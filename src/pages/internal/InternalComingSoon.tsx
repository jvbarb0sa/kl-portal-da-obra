import TextPressure from '@/components/visuals/TextPressure';

export default function InternalComingSoon() {
  return (
    <div className="flex items-center justify-center min-h-[70vh] px-6">
      <div className="w-full max-w-5xl h-[260px]">
        <TextPressure
          text="Em breve!"
          flex
          alpha={false}
          stroke={false}
          width
          weight
          italic
          textColor="hsl(var(--foreground))"
          minFontSize={48}
        />
      </div>
    </div>
  );
}