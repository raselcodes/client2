import ProductDetailsClient from "./ProductDetailsClient";

// Server Component wrapper: in Next.js 15+/16 `params` is a Promise, so it is
// awaited exactly once here and the resolved id is passed to the Client
// Component. Unwrapping it more than once on the client throws
// "An unsupported type was passed to use()" at runtime.
export default async function ProductPage({ params }) {
  const { id } = await params;
  return <ProductDetailsClient id={id} />;
}
