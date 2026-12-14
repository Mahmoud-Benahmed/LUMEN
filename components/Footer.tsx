import Logo from "./Logo";
export default function Footer() {
  return (
    <footer className="border-t border-white/10 px-5 py-12">
      <label className="block max-w-sm text-sm text-mist">
        Newsletter signup opens soon
        <input type="email" disabled placeholder="Your email" className="mt-3 w-full border-b border-white/30 bg-transparent py-2" />
      </label>
      <Logo className="mt-16 w-full" />
    </footer>
  );
}
