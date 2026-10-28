/* Figma "arrow-outward" — pixel-staircase diagonal (same union as Main's). */
export function ArrowOutward({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox='0 0 14 14'
      shapeRendering='crispEdges'
      aria-hidden
      style={{ display: 'block' }}
    >
      <path
        transform='translate(2 2)'
        fill='currentColor'
        d='M1.04395 9.91602H0V8.87207H1.04395V9.91602ZM9.91699 9.39453H8.87305V1.56543H8.35059V1.04395H0.521484V0H9.91699V9.39453ZM2.08789 8.87207H1.04395V7.82812H2.08789V8.87207ZM3.13184 7.8291H2.08789V6.78516H3.13184V7.8291ZM4.1748 6.78516H3.13184V5.74121H4.1748V6.78516ZM5.21973 5.74121H4.17578V4.69727H5.21973V5.74121ZM6.2627 4.69727H5.21973V3.65332H6.2627V4.69727ZM8.35059 2.60938H7.30762V3.65332H6.26367V2.60938H7.30664V1.56543H8.35059V2.60938Z'
      />
    </svg>
  );
}
