export default function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="190 478 880 208" fill="currentColor" role="img" aria-label="Lumen" className={className}>
      <path d="M196 576h15v87h85v15H196zM568 678V574l60 66 60-66v104h-14v-68l-46 50-46-50v68zM777 576h97v14h-82v30h75v14h-75v29h82v15h-97zM958 678V577l89 72v-73h15v104l-89-72v70z"/>
      <path d="M382 576v56c0 25 20 39 46 39s46-14 46-39v-56" fill="none" stroke="currentColor" strokeWidth="15" />
      <circle cx="628" cy="498" r="14" />
    </svg>
  );
}
