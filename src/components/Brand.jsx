export default function Brand({ size = 44 }) {
  return (
    <>
      <img className="logo-img" src="/asset/logo-latihan-cpns-ikon.png" alt="" width={size} height={size} />
      <span className="brand-t"><b>Latihan CPNS</b><small>TES SKD ONLINE</small></span>
    </>
  );
}
