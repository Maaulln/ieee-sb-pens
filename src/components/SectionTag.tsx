interface SectionTagProps {
  label: string;
}

export default function SectionTag({ label }: SectionTagProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-9 h-[3px] bg-white rounded-full" />
      <span className="text-sm text-white/70 font-medium tracking-wide">{label}</span>
    </div>
  );
}
