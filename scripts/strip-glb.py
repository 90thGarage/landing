#!/usr/bin/env python3
"""Shrink a glTF (.glb) down to the geometry the dither shaders actually read.

Every mesh here is drawn with a custom ShaderMaterial that only uses POSITION and
NORMAL, so materials, textures, images, samplers, tangents and UV sets are dead
weight (the CRT monitor shipped 5 embedded textures: 3 MB for ~100 KB of geometry).

The node tree (names, transforms) and mesh names are kept as-is, because the app
finds the monitor glass by name and relies on the file's own orientation.

usage: python3 scripts/strip-glb.py in.glb out.glb
"""
import json
import struct
import sys
from pathlib import Path

FMT = {5126: 'f', 5123: 'H', 5125: 'I', 5121: 'B', 5122: 'h', 5120: 'b'}
SIZE = {5126: 4, 5123: 2, 5125: 4, 5121: 1, 5122: 2, 5120: 1}
NCOMP = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def main(src, dst):
    raw = Path(src).read_bytes()
    jl = struct.unpack('<I', raw[12:16])[0]
    j = json.loads(raw[20:20 + jl])
    blob = raw[20 + jl + 8:]

    def read(ai):
        a = j['accessors'][ai]
        v = j['bufferViews'][a['bufferView']]
        n, sz = NCOMP[a['type']], SIZE[a['componentType']]
        stride = v.get('byteStride', sz * n)
        start = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        f = '<' + FMT[a['componentType']] * n
        return [struct.unpack_from(f, blob, start + i * stride) for i in range(a['count'])]

    out_accessors, out_views, chunks = [], [], []
    offset = 0

    def add(data_bytes, accessor, target):
        nonlocal offset
        pad = -len(data_bytes) % 4
        out_views.append({'buffer': 0, 'byteOffset': offset, 'byteLength': len(data_bytes), 'target': target})
        accessor['bufferView'] = len(out_views) - 1
        out_accessors.append(accessor)
        chunks.append(data_bytes + b'\0' * pad)
        offset += len(data_bytes) + pad
        return len(out_accessors) - 1

    new_meshes = []
    for mesh in j['meshes']:
        prims = []
        for p in mesh['primitives']:
            attrs = {}
            for name in ('POSITION', 'NORMAL'):
                if name not in p['attributes']:
                    continue
                data = read(p['attributes'][name])
                acc = {'componentType': 5126, 'count': len(data), 'type': 'VEC3'}
                if name == 'POSITION':
                    acc['min'] = [min(v[i] for v in data) for i in range(3)]
                    acc['max'] = [max(v[i] for v in data) for i in range(3)]
                attrs[name] = add(b''.join(struct.pack('<3f', *v) for v in data), acc, 34962)
            new = {'attributes': attrs}
            if 'mode' in p:
                new['mode'] = p['mode']
            if 'indices' in p:
                idx = [x[0] for x in read(p['indices'])]
                ctype = 5123 if max(idx, default=0) < 65536 else 5125
                code = 'H' if ctype == 5123 else 'I'
                new['indices'] = add(struct.pack('<%d%s' % (len(idx), code), *idx),
                                     {'componentType': ctype, 'count': len(idx), 'type': 'SCALAR'}, 34963)
            prims.append(new)
        m = {'primitives': prims}
        if 'name' in mesh:
            m['name'] = mesh['name']
        new_meshes.append(m)

    out = {
        'asset': {'version': '2.0', 'generator': 'strip-glb.py'},
        'scene': j.get('scene', 0),
        'scenes': j['scenes'],
        'nodes': j['nodes'],
        'meshes': new_meshes,
        'accessors': out_accessors,
        'bufferViews': out_views,
        'buffers': [{'byteLength': offset}],
    }
    body = b''.join(chunks)
    jb = json.dumps(out, separators=(',', ':')).encode()
    jb += b' ' * (-len(jb) % 4)
    total = 12 + 8 + len(jb) + 8 + len(body)
    Path(dst).write_bytes(
        struct.pack('<4sII', b'glTF', 2, total)
        + struct.pack('<I4s', len(jb), b'JSON') + jb
        + struct.pack('<I4s', len(body), b'BIN\0') + body
    )
    print(f'{src}: {len(raw):,} bytes -> {dst}: {total:,} bytes ({100 * total / len(raw):.1f}%)')
    print('dropped:', {k: len(j.get(k, [])) for k in ('materials', 'textures', 'images', 'samplers')})


if __name__ == '__main__':
    main(*sys.argv[1:3])
