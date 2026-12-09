import type { APIRoute, GetStaticPaths } from "astro";
import { VIEWS } from "../../globe-svg";

export const getStaticPaths: GetStaticPaths = () => Object.keys(VIEWS).map((view) => ({ params: { view } }));

export const GET: APIRoute = ({ params }) =>
  new Response(VIEWS[params.view!], { headers: { "Content-Type": "image/svg+xml" } });
