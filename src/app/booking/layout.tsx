/** Wrapper for booking routes. Use min-h-screen + overflow-auto so destination page can scroll; map-selection provides its own containment. */
export default function BookingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen w-full overflow-auto">
      {children}
    </div>
  );
}
