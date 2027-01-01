export default function Footer() {
  return (
    <footer className="site-footer shrink-0 flex flex-wrap justify-center px-4 py-2 text-[11px] text-zinc-600">
      <span suppressHydrationWarning>© {new Date().getFullYear()} Charlie Nicholson. Check out the free, self-hostable API at <a className="hover:underline" href="https://github.com/crnicholson/traded-on-the-hill" target="_blank" rel="noopener noreferrer">github.com/crnicholson/traded-on-the-hill</a>.</span>
    </footer>
  );
}