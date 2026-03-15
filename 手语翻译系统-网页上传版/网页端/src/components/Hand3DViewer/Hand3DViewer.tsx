import { useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { ConvexGeometry } from 'three/examples/jsm/geometries/ConvexGeometry.js';

// ── 材质（模块级单例）────────────────────────────────────────────
const skinMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color(0xd4956a),
  roughness: 0.65,
  metalness: 0.0,
  emissive: new THREE.Color(0x3d1a0a),
  emissiveIntensity: 0.06,
});

const nailMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color(0xf5dcc8),
  roughness: 0.15,
  metalness: 0.08,
});

// ── 骨段定义 ─────────────────────────────────────────────────────
const FINGER_SEGMENTS = [
  { from: 1,  to: 2,  rBase: 0.022, rTip: 0.018 },
  { from: 2,  to: 3,  rBase: 0.018, rTip: 0.015 },
  { from: 3,  to: 4,  rBase: 0.015, rTip: 0.010 },
  { from: 5,  to: 6,  rBase: 0.020, rTip: 0.017 },
  { from: 6,  to: 7,  rBase: 0.017, rTip: 0.014 },
  { from: 7,  to: 8,  rBase: 0.014, rTip: 0.009 },
  { from: 9,  to: 10, rBase: 0.021, rTip: 0.018 },
  { from: 10, to: 11, rBase: 0.018, rTip: 0.015 },
  { from: 11, to: 12, rBase: 0.015, rTip: 0.009 },
  { from: 13, to: 14, rBase: 0.019, rTip: 0.016 },
  { from: 14, to: 15, rBase: 0.016, rTip: 0.013 },
  { from: 15, to: 16, rBase: 0.013, rTip: 0.008 },
  { from: 17, to: 18, rBase: 0.016, rTip: 0.013 },
  { from: 18, to: 19, rBase: 0.013, rTip: 0.011 },
  { from: 19, to: 20, rBase: 0.011, rTip: 0.007 },
];

const KNUCKLE_INDICES = [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20];
const KNUCKLE_RADII: Record<number, number> = {
  1: 0.020, 2: 0.017, 3: 0.014, 4: 0.010,
  5: 0.023, 6: 0.018, 7: 0.015, 8: 0.010,
  9: 0.023, 10: 0.019, 11: 0.016, 12: 0.010,
  13: 0.021, 14: 0.017, 15: 0.014, 16: 0.009,
  17: 0.019, 18: 0.014, 19: 0.012, 20: 0.008,
};

const NAIL_TIPS = [
  { tip: 4,  prev: 3  },
  { tip: 8,  prev: 7  },
  { tip: 12, prev: 11 },
  { tip: 16, prev: 15 },
  { tip: 20, prev: 19 },
];

// ── 坐标变换 ─────────────────────────────────────────────────────
function toLandmarkVec3(point: number[]): THREE.Vector3 {
  return new THREE.Vector3(
    point[0] * 2 - 1,
    -(point[1] * 2 - 1),
    point[2] * 2
  );
}

// ── 模块级复用对象（避免每帧 GC）────────────────────────────────
const _dir = new THREE.Vector3();
const _mid = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _up = new THREE.Vector3(0, 1, 0);
const _fwd = new THREE.Vector3(0, 0, 1);
const _a = new THREE.Vector3();
const _b = new THREE.Vector3();

const LERP_SPEED = 0.18;

// ── 带插值的手部模型（全部用 useFrame 命令式更新）───────────────
interface HandModelProps {
  landmarks: number[][];
  isAnimating?: boolean;
}

function RealisticHandModel({ landmarks, isAnimating }: HandModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const palmRef = useRef<THREE.Mesh>(null);
  const segRefs = useRef<THREE.Mesh[]>([]);
  const knuckleRefs = useRef<THREE.Mesh[]>([]);
  const nailRefs = useRef<THREE.Mesh[]>([]);
  const palmFrameRef = useRef(0);

  const smoothed = useRef<THREE.Vector3[]>(landmarks.map(toLandmarkVec3));
  const target = useRef<THREE.Vector3[]>(landmarks.map(toLandmarkVec3));

  useEffect(() => {
    target.current = landmarks.map(toLandmarkVec3);
  }, [landmarks]);

  useFrame((state) => {
    const s = smoothed.current;
    const t = target.current;

    // 插值所有 21 个关键点
    for (let i = 0; i < s.length; i++) s[i].lerp(t[i], LERP_SPEED);

    // 更新手指骨段位置 + 朝向 + 长度（scale.y）
    FINGER_SEGMENTS.forEach((seg, i) => {
      const mesh = segRefs.current[i];
      if (!mesh) return;
      _mid.copy(s[seg.from]).lerp(s[seg.to], 0.5);
      mesh.position.copy(_mid);
      _dir.copy(s[seg.to]).sub(s[seg.from]);
      mesh.scale.y = _dir.length();
      _quat.setFromUnitVectors(_up, _dir.normalize());
      mesh.quaternion.copy(_quat);
    });

    // 更新关节球位置
    KNUCKLE_INDICES.forEach((idx, i) => {
      const mesh = knuckleRefs.current[i];
      if (mesh) mesh.position.copy(s[idx]);
    });

    // 更新指甲位置 + 朝向
    NAIL_TIPS.forEach((n, i) => {
      const mesh = nailRefs.current[i];
      if (!mesh) return;
      _dir.copy(s[n.tip]).sub(s[n.prev]).normalize();
      mesh.position.copy(s[n.tip]).addScaledVector(_dir, 0.004);
      _quat.setFromUnitVectors(_fwd, _dir);
      mesh.quaternion.copy(_quat);
    });

    // 更新手掌凸包（每 3 帧重建一次，降低开销）
    if (palmRef.current && ++palmFrameRef.current % 3 === 0) {
      _a.copy(s[5]).sub(s[0]);
      _b.copy(s[17]).sub(s[0]);
      const palmNorm = _a.clone().cross(_b).normalize().multiplyScalar(0.018);
      const neg = palmNorm.clone().negate();
      const palmPts = [0, 1, 5, 9, 13, 17].flatMap(i => [
        s[i].clone().add(palmNorm),
        s[i].clone().add(neg),
      ]);
      const oldGeo = palmRef.current.geometry;
      palmRef.current.geometry = new ConvexGeometry(palmPts);
      oldGeo.dispose();
    }

    // 旋转动画
    if (groupRef.current) {
      if (isAnimating) {
        groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.25;
      } else {
        groupRef.current.rotation.y *= 0.92;
      }
    }
  });

  return (
    <group ref={groupRef}>
      {/* 手掌 */}
      <mesh ref={palmRef} castShadow receiveShadow>
        <bufferGeometry />
        <primitive object={skinMaterial} attach="material" />
      </mesh>

      {/* 手指骨段：高度=1，通过 scale.y 控制实际长度 */}
      {FINGER_SEGMENTS.map((seg, i) => (
        <mesh key={`seg-${i}`} ref={el => { if (el) segRefs.current[i] = el; }} castShadow>
          <cylinderGeometry args={[seg.rTip, seg.rBase, 1, 12, 1]} />
          <primitive object={skinMaterial} attach="material" />
        </mesh>
      ))}

      {/* 关节球 */}
      {KNUCKLE_INDICES.map((idx, i) => (
        <mesh key={`k-${idx}`} ref={el => { if (el) knuckleRefs.current[i] = el; }} castShadow>
          <sphereGeometry args={[KNUCKLE_RADII[idx], 12, 12]} />
          <primitive object={skinMaterial} attach="material" />
        </mesh>
      ))}

      {/* 指甲 */}
      {NAIL_TIPS.map((_n, i) => (
        <mesh key={`nail-${i}`} ref={el => { if (el) nailRefs.current[i] = el; }}>
          <boxGeometry args={[0.016, 0.012, 0.003]} />
          <primitive object={nailMaterial} attach="material" />
        </mesh>
      ))}
    </group>
  );
}

// ── 背景星点（位置固定，不随渲染重建）────────────────────────────
const STAR_POSITIONS = Array.from({ length: 50 }, () => [
  (Math.random() - 0.5) * 6,
  (Math.random() - 0.5) * 6,
  (Math.random() - 0.5) * 3 - 1.5,
] as [number, number, number]);

function Background() {
  return (
    <>
      <mesh position={[0, 0, -3.5]}>
        <planeGeometry args={[12, 12]} />
        <meshBasicMaterial color="#0a0a18" />
      </mesh>
      {STAR_POSITIONS.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[0.007, 6, 6]} />
          <meshBasicMaterial color="#c68642" transparent opacity={0.25} />
        </mesh>
      ))}
    </>
  );
}

// ── 导出组件 ─────────────────────────────────────────────────────
interface Hand3DViewerProps {
  landmarks?: number[][];
  isAnimating?: boolean;
}

export const Hand3DViewer = ({ landmarks, isAnimating = false }: Hand3DViewerProps) => {
  return (
    <div className="w-full h-full rounded-lg overflow-hidden shadow-2xl relative"
      style={{ background: 'linear-gradient(135deg, #0a0a18 0%, #0f0a1e 50%, #0a0f18 100%)' }}>
      <Canvas shadows gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}>
        <PerspectiveCamera makeDefault position={[0, 0, 2.5]} fov={50} />
        <OrbitControls
          enableZoom enablePan
          minDistance={1} maxDistance={5}
          enableDamping dampingFactor={0.06}
        />

        <ambientLight intensity={0.35} />
        <directionalLight position={[1, 3, 2]} intensity={1.4} castShadow
          shadow-mapSize={[1024, 1024]} />
        <pointLight position={[-1, -1, 1]} intensity={0.5} color="#ffaa66" />
        <pointLight position={[0, 0, -2]} intensity={0.3} color="#6699ff" />

        <Background />

        {landmarks && (
          <RealisticHandModel landmarks={landmarks} isAnimating={isAnimating} />
        )}

        <gridHelper args={[3, 30, '#222233', '#111122']} position={[0, -1.2, 0]} />
        <fog attach="fog" args={['#0a0a18', 5, 10]} />
      </Canvas>

      {!landmarks && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center text-white">
            <div className="text-6xl mb-4 animate-pulse">🤟</div>
            <p className="text-xl font-medium opacity-80">等待手语动画...</p>
            <p className="text-sm opacity-40 mt-2">输入文字后点击生成</p>
          </div>
        </div>
      )}

      <div className="absolute bottom-4 left-4 text-white text-xs rounded-lg px-3 py-2"
        style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(6px)' }}>
        <p>🖱️ 左键旋转 · 滚轮缩放 · 右键平移</p>
      </div>
    </div>
  );
};
