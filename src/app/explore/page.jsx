import { redirect } from 'next/navigation'

/** Canonical discovery route lives at /search; /explore is the alias. */
export default function ExplorePage() {
  redirect('/search')
}
