import { notFound } from "next/navigation";

/** Unknown addresses get the not-found page with the header and footer of the site. */
export default function Missing() {
  notFound();
}
