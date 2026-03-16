import city1 from "@/assets/places/city1.jpg";
import city2 from "@/assets/places/city2.jpg";
import city3 from "@/assets/places/city3.jpg";
import city4 from "@/assets/places/city4.jpg";
import city5 from "@/assets/places/city5.jpg";
import city6 from "@/assets/places/city6.jpg";
import city7 from "@/assets/places/city7.jpg";
import city8 from "@/assets/places/city8.jpg";

const columns = [
  [city1, city5, city3, city7],
  [city2, city6, city4, city8],
  [city3, city7, city1, city5],
  [city4, city8, city2, city6],
];

const ScrollingBackground = () => {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0 flex gap-3 px-3">
        {columns.map((col, colIdx) => (
          <div
            key={colIdx}
            className="flex-1 overflow-hidden relative"
          >
            <div
              className={`flex flex-col gap-3 ${
                colIdx % 2 === 0 ? "animate-scroll-up" : "animate-scroll-down"
              }`}
            >
              {/* Double the images for seamless loop */}
              {[...col, ...col].map((src, imgIdx) => (
                <div
                  key={imgIdx}
                  className="w-full rounded-xl overflow-hidden shrink-0"
                  style={{ aspectRatio: "2/3" }}
                >
                  <img
                    src={src}
                    alt=""
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      {/* Overlay to make content readable */}
      <div className="absolute inset-0 bg-background/70 dark:bg-background/75 backdrop-blur-[1px]" />
    </div>
  );
};

export default ScrollingBackground;
