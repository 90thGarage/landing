#!/usr/bin/env python3
"""Split the Sketchfab "old computer" glTF into case / keyboard / mouse.

The source file merges the whole PC into one mesh, so there is nothing to pick
by node name. Instead we find the connected islands of triangles, classify each
island from its bounding box, and write one small .glb per part.

Source frame is Z-up (the monitor sits above the case at +Z, the keyboard in
front at -Y). Output is Y-up with the front at +Z: (x, y, z) -> (x, z, -y), a
pure rotation, so winding and normals stay valid.

Each part is written CENTRED on its own bounding box; the script prints where
that centre belongs (and the size to use as `fit`) in the rig space that
app/components/crtPartsConfig.ts uses, with the case centred under the monitor
and its top face meeting the monitor's base.

Dropped on purpose: the monitor (we have our own) and the two long cable islands
(they would stretch between parts that now fly in separately).

usage: python3 scripts/split-old-computer.py old_computer.glb public/models/pc
"""
import json
import struct
import sys
from pathlib import Path

K = 0.05          # source units -> rig units (case ends up ~2.2 wide)
MONITOR_BOTTOM = -0.92  # y of the base of our monitor in the rig


def load(path):
    b = Path(path).read_bytes()
    jl = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + jl])
    bin_ = b[20 + jl + 8:]
    fmt = {5126: 'f', 5123: 'H', 5125: 'I', 5121: 'B'}
    size = {5126: 4, 5123: 2, 5125: 4, 5121: 1}
    nc = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}

    def read(ai):
        a = j['accessors'][ai]
        v = j['bufferViews'][a['bufferView']]
        n, sz = nc[a['type']], size[a['componentType']]
        stride = v.get('byteStride', sz * n)
        start = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        f = '<' + fmt[a['componentType']] * n
        return [struct.unpack_from(f, bin_, start + i * stride) for i in range(a['count'])]

    prim = j['meshes'][0]['primitives'][0]
    pos = read(prim['attributes']['POSITION'])
    nrm = read(prim['attributes']['NORMAL'])
    idx = [x[0] for x in read(prim['indices'])]
    return pos, nrm, [idx[i:i + 3] for i in range(0, len(idx), 3)]


def islands(pos, tris):
    ids, vid = {}, []
    for p in pos:
        vid.append(ids.setdefault(tuple(round(c * 500) for c in p), len(ids)))
    parent = list(range(len(ids)))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for t in tris:
        r = find(vid[t[0]])
        parent[find(vid[t[1]])] = r
        parent[find(vid[t[2]])] = r
    groups = {}
    for ti, t in enumerate(tris):
        groups.setdefault(find(vid[t[0]]), []).append(ti)
    out = []
    for tl in groups.values():
        pts = [pos[v] for ti in tl for v in tris[ti]]
        out.append({
            'tris': tl,
            'min': [min(p[i] for p in pts) for i in range(3)],
            'max': [max(p[i] for p in pts) for i in range(3)],
        })
    return out


def classify(c):
    (x0, y0, z0), (x1, y1, z1) = c['min'], c['max']
    if z0 >= -0.2:
        return 'monitor'
    if x0 >= 43:
        return 'mouse'
    # cables are long AND lie below the case's top; the case body is long too
    if (y1 - y0) > 25 and z1 < -5:
        return 'cable'
    if y0 >= -17.5:
        return 'case'
    return 'keyboard'


def write_glb(path, verts, norms, indices, mn, mx):
    pos_b = b''.join(struct.pack('<3f', *v) for v in verts)
    nrm_b = b''.join(struct.pack('<3f', *n) for n in norms)
    big = len(verts) > 65535
    idx_b = struct.pack('<%d%s' % (len(indices), 'I' if big else 'H'), *indices)
    pad = lambda b: b + b'\0' * (-len(b) % 4)
    pos_b, nrm_b, idx_b = pad(pos_b), pad(nrm_b), pad(idx_b)
    blob = pos_b + nrm_b + idx_b
    j = {
        'asset': {'version': '2.0', 'generator': 'split-old-computer.py'},
        'scene': 0,
        'scenes': [{'nodes': [0]}],
        'nodes': [{'mesh': 0}],
        'meshes': [{'primitives': [{'attributes': {'POSITION': 0, 'NORMAL': 1}, 'indices': 2}]}],
        'accessors': [
            {'bufferView': 0, 'componentType': 5126, 'count': len(verts), 'type': 'VEC3', 'min': mn, 'max': mx},
            {'bufferView': 1, 'componentType': 5126, 'count': len(norms), 'type': 'VEC3'},
            {'bufferView': 2, 'componentType': 5125 if big else 5123, 'count': len(indices), 'type': 'SCALAR'},
        ],
        'bufferViews': [
            {'buffer': 0, 'byteOffset': 0, 'byteLength': len(pos_b), 'target': 34962},
            {'buffer': 0, 'byteOffset': len(pos_b), 'byteLength': len(nrm_b), 'target': 34962},
            {'buffer': 0, 'byteOffset': len(pos_b) + len(nrm_b), 'byteLength': len(idx_b), 'target': 34963},
        ],
        'buffers': [{'byteLength': len(blob)}],
    }
    jb = json.dumps(j, separators=(',', ':')).encode()
    jb += b' ' * (-len(jb) % 4)
    total = 12 + 8 + len(jb) + 8 + len(blob)
    Path(path).write_bytes(
        struct.pack('<4sII', b'glTF', 2, total)
        + struct.pack('<I4s', len(jb), b'JSON') + jb
        + struct.pack('<I4s', len(blob), b'BIN\0') + blob
    )


def main(src, out_dir):
    pos, nrm, tris = load(src)
    isl = islands(pos, tris)
    parts = {}
    for c in isl:
        parts.setdefault(classify(c), []).append(c)
    print({k: (len(v), sum(len(c['tris']) for c in v)) for k, v in parts.items()}, '(islands, tris)')

    up = lambda p: (p[0], p[2], -p[1])  # Z-up -> Y-up, front toward +Z
    case = parts['case']
    cx = (min(c['min'][0] for c in case) + max(c['max'][0] for c in case)) / 2
    cy = (min(c['min'][1] for c in case) + max(c['max'][1] for c in case)) / 2
    case_top = max(c['max'][2] for c in case)

    Path(out_dir).mkdir(parents=True, exist_ok=True)
    for name in ('case', 'keyboard', 'mouse'):
        used = sorted({v for c in parts[name] for ti in c['tris'] for v in tris[ti]})
        remap = {v: i for i, v in enumerate(used)}
        vs = [up(pos[v]) for v in used]
        ns = [up(nrm[v]) for v in used]
        mn = [min(v[i] for v in vs) for i in range(3)]
        mx = [max(v[i] for v in vs) for i in range(3)]
        ctr = [(a + b) / 2 for a, b in zip(mn, mx)]
        vs = [tuple(v[i] - ctr[i] for i in range(3)) for v in vs]
        gmn = [min(v[i] for v in vs) for i in range(3)]
        gmx = [max(v[i] for v in vs) for i in range(3)]
        idx = [remap[v] for c in parts[name] for ti in c['tris'] for v in tris[ti]]
        write_glb(Path(out_dir) / f'{name}.glb', vs, ns, idx, gmn, gmx)
        # centre of this part in rig space
        rig = (
            round((ctr[0] - cx) * K, 3),
            round(MONITOR_BOTTOM + (ctr[1] - case_top) * K, 3),
            round((ctr[2] - (-cy)) * K, 3),
        )
        size = max(b - a for a, b in zip(mn, mx))
        print(f'{name:9s} tris={len(idx)//3:5d} verts={len(vs):5d}  assembled.pos={list(rig)}  fit={round(size * K, 3)}')


if __name__ == '__main__':
    main(*sys.argv[1:3])
