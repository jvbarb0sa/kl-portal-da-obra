interface DateSeparatorProps {
  label: string;
}

export function DateSeparator({ label }: DateSeparatorProps) {
  return (
    <div className="flex items-center justify-center my-3">
      <span
        className="text-[12px] font-medium px-3.5 py-1 rounded-full"
        style={{ background: 'rgba(0,0,0,0.07)', color: '#6e6e73' }}
      >
        {label}
      </span>
    </div>
  );
}
