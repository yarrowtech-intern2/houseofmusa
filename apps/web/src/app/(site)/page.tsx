// Body content for "/" is supplied by ExperienceProvider (in the (site)
// layout) based on pathname, not by this file - the persistent Canvas +
// home DOM chrome live there so they can survive navigation to/from
// "/gallery" without remounting. This file exists purely so "/" is a real
// route segment (metadata, static export output).
export default function HomePage() {
  return null;
}
