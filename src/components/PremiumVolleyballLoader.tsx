"use client";

export default function VolleyballLoader() {
  return (
    <div className="flex min-h-[200px]  w-full items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <img
          src="/bumbug.png"
          alt="Volleyball"
          className="h-17 w-17 animate-bounce"
        />
        {/* <Volleyball className="h-14 w-14 animate-bounce text-white" /> */}

        {/* Text */}
        <div className="flex items-center gap-2 text-gray-500">
          <span className="text-sm font-medium">Loading</span>

          <div className="flex gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-gray-400 animate-bounce" />
            <span className="h-1.5 w-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:200ms]" />
            <span className="h-1.5 w-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:400ms]" />
          </div>
        </div>
      </div>
    </div>
  );
}
