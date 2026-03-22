interface DateSeparatorProps {
  label: string;
}

export function DateSeparator({ label }: DateSeparatorProps) {
  return (
    <div className="flex items-center justify-center my-3">
      <span
        className="text-[11px] font-semibold px-3.5 py-1 rounded-full"
        style={{ background: 'rgba(0,0,0,0.06)', color: '#718096' }}
      >
        {label}
      </span>
    </div>
  );
}
