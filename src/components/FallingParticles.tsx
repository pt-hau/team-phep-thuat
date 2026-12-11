import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';

/** Hướng rơi/bay của hạt. Truyền 1 hướng, hoặc 1 danh sách để mỗi hạt random 1 hướng. */
export type FallDirection =
  | 'down' // rơi thẳng xuống
  | 'down-sway' // rơi xuống uốn lượn
  | 'down-diagonal' // rơi xéo xuống
  | 'up' // bay thẳng từ dưới lên
  | 'up-sway' // bay lên uốn lượn
  | 'left-to-right' // bay ngang trái sang phải
  | 'right-to-left'; // bay ngang phải sang trái

export type FallingParticlesProps = {
  /** Danh sách ảnh hạt. Mỗi hạt random 1 ảnh trong danh sách, và đổi ảnh mới mỗi lần hồi sinh. */
  images: string[];
  /** Nội dung được bọc — hiệu ứng phủ lên toàn bộ vùng của thẻ này. */
  children: ReactNode;
  /** Số lượng hạt. Mặc định 200. */
  count?: number;
  /** Khoảng z-index của từng hạt so với nội dung trang (KHÔNG còn xếp hạng nội bộ
   *  trong overlay nữa — xem ghi chú ở dưới). Mặc định [0, 100]: hạt z < 40 rơi
   *  SAU nội dung (trên nền cảnh), z 40–59 xen kẽ với UI, z 60–100 trên cả
   *  modal lẫn toast. */
  zIndex?: [number, number];
  /** Khoảng tốc độ (px/frame ở 60fps). Mặc định [0.5, 1.5]. */
  speed?: [number, number];
  /** Khoảng kích thước hạt (px). Mặc định [15, 30]. */
  size?: [number, number];
  /** Hướng rơi/bay. Mặc định 'down-sway'. */
  direction?: FallDirection | FallDirection[];
  /** Độ trôi ngang mỗi frame cho hướng 'down-diagonal' (px/frame, số dương trôi sang phải).
   *  Muốn trôi sang trái thì truyền số âm, ví dụ [-0.9, -0.3]. Mặc định [0.3, 0.9]. */
  drift?: [number, number];
  /** className thêm cho thẻ bọc ngoài. */
  className?: string;
  /** style thêm cho thẻ bọc ngoài. */
  style?: CSSProperties;
};

type ParticleOptions = {
  images: string[];
  zIndex: [number, number];
  speed: [number, number];
  size: [number, number];
  drift: [number, number];
  direction: FallDirection | FallDirection[];
};

type ParticleState = {
  x: number;
  y: number;
  speed: number;
  swayRange: number;
  angle: number;
  angleSpeed: number;
  size: number;
  zIndex: number;
  image: string;
  direction: FallDirection;
  driftX: number;
};

const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

const pickRandom = <T,>(list: readonly T[]): T =>
  list[Math.floor(Math.random() * list.length)];

const isUpward = (direction: FallDirection) =>
  direction === 'up' || direction === 'up-sway';

/** Tạo 1 hạt mới ở phía ngoài mép mà nó sẽ đi vào (trên, dưới, trái hoặc phải). */
const createParticle = (
  width: number,
  height: number,
  opts: ParticleOptions,
): ParticleState => {
  const direction = Array.isArray(opts.direction)
    ? pickRandom(opts.direction)
    : opts.direction;

  // Vị trí xuất phát: ngoài mép đi vào
  let x = Math.random() * width;
  let y = randomInRange(-500, -100);
  if (isUpward(direction)) {
    y = height + randomInRange(20, 300);
  } else if (direction === 'left-to-right') {
    x = randomInRange(-500, -100);
    y = Math.random() * height;
  } else if (direction === 'right-to-left') {
    x = width + randomInRange(20, 300);
    y = Math.random() * height;
  }

  return {
    x,
    y,
    speed: randomInRange(opts.speed[0], opts.speed[1]),
    swayRange: randomInRange(1, 50),
    angle: Math.random() * Math.PI * 2,
    angleSpeed: randomInRange(0.02, 0.05),
    size: randomInRange(opts.size[0], opts.size[1]),
    zIndex: Math.floor(randomInRange(opts.zIndex[0], opts.zIndex[1] + 1)),
    image: pickRandom(opts.images),
    direction,
    driftX: randomInRange(opts.drift[0], opts.drift[1]),
  };
};

/** Cập nhật vị trí hạt sau 1 frame, theo hướng của hạt đó. */
const stepParticle = (particle: ParticleState) => {
  particle.angle += particle.angleSpeed;
  const sway =
    Math.sin(particle.angle * 0.9) * (particle.swayRange / 60) +
    Math.cos(particle.angle * 1.3) * (particle.swayRange / 90);

  switch (particle.direction) {
    case 'down':
      particle.y += particle.speed;
      break;
    case 'down-sway':
      particle.y += particle.speed;
      particle.x += sway;
      break;
    case 'down-diagonal':
      particle.y += particle.speed;
      particle.x += particle.driftX;
      break;
    case 'up':
      particle.y -= particle.speed;
      break;
    case 'up-sway':
      particle.y -= particle.speed;
      particle.x += sway;
      break;
    case 'left-to-right':
      particle.x += particle.speed;
      break;
    case 'right-to-left':
      particle.x -= particle.speed;
      break;
  }
};

/** Hạt đã bay ra khỏi khung chưa (tới mép đối diện thì hồi sinh). */
const isOutOfBounds = (particle: ParticleState, width: number, height: number) => {
  switch (particle.direction) {
    case 'down':
    case 'down-sway':
    case 'down-diagonal':
      return particle.y > height + 120;
    case 'up':
    case 'up-sway':
      return particle.y < -120;
    case 'left-to-right':
      return particle.x > width + 120;
    case 'right-to-left':
      return particle.x < -120;
  }
};

/**
 * Bọc quanh bất kỳ giao diện nào để phủ hiệu ứng hạt rơi/bay lên vùng đó.
 * Thẻ được bọc to bao nhiêu thì hạt bay trong đúng vùng đó bấy nhiêu
 * (tự đo kích thước bằng ResizeObserver, đổi kích thước vẫn chạy tiếp).
 *
 * Z-index từng hạt có ý nghĩa THẬT so với nội dung trang: lớp phủ KHÔNG đặt
 * z-index nên không tạo stacking context riêng — mỗi hạt mang z-index của
 * nó và xếp lớp chung với header/modal/toast của trang (xem thang z-index
 * ở đầu src/index.css). Hạt z thấp (0–39) rơi sau nội dung nhưng vẫn thấy
 * được vì lớp nền trang (app-bg / scene-bg) được đặt ở z -20/-15, thấp hơn hạt.
 * Lớp phủ và hạt đều pointer-events: none nên không chặn click.
 *
 * @example
 * ```tsx
 * <FallingParticles
 *   images={['/images/icons/snow.png', '/images/icons/snowflake-2.png']}
 *   count={120}
 *   direction="down-sway"
 *   speed={[0.5, 1.5]}
 *   zIndex={[0, 100]}
 * >
 *   <GameScreen />
 * </FallingParticles>
 * ```
 */
const FallingParticles = ({
  images,
  children,
  count = 200,
  zIndex = [0, 100],
  speed = [0.5, 1.5],
  size = [15, 30],
  direction = 'down-sway',
  drift = [0.3, 0.9],
  className,
  style,
}: FallingParticlesProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const refs = useRef<(HTMLImageElement | null)[]>([]);
  const [box, setBox] = useState({ width: 0, height: 0 });

  // Key dạng chuỗi để useMemo không tạo lại hạt mỗi lần render
  // khi props truyền vào là array literal mới (ví dụ zIndex={[0, 100]}).
  const imagesKey = images.join('|');
  const directionKey = Array.isArray(direction) ? direction.join('|') : direction;

  const particles = useMemo(() => {
    if (box.width === 0 || box.height === 0 || images.length === 0) return [];
    const opts: ParticleOptions = { images, zIndex, speed, size, drift, direction };
    return Array.from({ length: count }, () =>
      createParticle(box.width, box.height, opts),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    box.width,
    box.height,
    count,
    imagesKey,
    zIndex[0],
    zIndex[1],
    speed[0],
    speed[1],
    size[0],
    size[1],
    drift[0],
    drift[1],
    directionKey,
  ]);

  // Đo kích thước thẻ được bọc, đổi kích thước thì đo lại (debounce 150ms).
  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    let timeoutId: number;
    const measure = () => {
      const rect = element.getBoundingClientRect();
      setBox({ width: rect.width, height: rect.height });
    };
    measure();
    const onResize = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(measure, 150);
    };
    const observer = new ResizeObserver(onResize);
    observer.observe(element);
    return () => {
      clearTimeout(timeoutId);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (particles.length === 0) return;
    let animationId: number;
    const opts: ParticleOptions = { images, zIndex, speed, size, drift, direction };

    const animate = () => {
      particles.forEach((particle, index) => {
        const element = refs.current[index];
        if (!element) return;

        stepParticle(particle);

        if (isOutOfBounds(particle, box.width, box.height)) {
          // Hồi sinh: random lại toàn bộ, kể cả ảnh và hướng (nếu direction là danh sách).
          const next = createParticle(box.width, box.height, opts);
          Object.assign(particle, next);
          element.style.width = `${next.size}px`;
          element.style.height = `${next.size}px`;
          element.style.zIndex = `${next.zIndex}`;
          element.src = next.image;
        }

        element.style.transform = `translate(${particle.x}px, ${particle.y}px) rotate(${
          particle.angle * 40
        }deg)`;
      });
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [particles, box.width, box.height]);

  return (
    <div ref={containerRef} className={`relative ${className ?? ''}`} style={style}>
      {children}
      {particles.length > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {particles.map((particle, index) => (
            <img
              ref={(element) => {
                refs.current[index] = element;
              }}
              key={index}
              src={particle.image}
              alt=""
              draggable={false}
              className="absolute left-0 top-0 will-change-transform object-cover"
              style={{
                width: `${particle.size}px`,
                height: `${particle.size}px`,
                zIndex: particle.zIndex,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FallingParticles;
