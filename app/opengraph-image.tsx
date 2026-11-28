import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const dynamic = "force-static";

export const alt = "90th — fast. and done properly.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NIGHT = "#1F1F1B";

export default async function Image() {
  const avatar = await readFile(
    join(process.cwd(), "public/logos/avatar-light.jpg"),
  );
  const src = `data:image/jpeg;base64,${avatar.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: NIGHT,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt=""
          width={size.height}
          height={size.height}
          style={{ objectFit: "contain" }}
        />
      </div>
    ),
    { ...size },
  );
}
