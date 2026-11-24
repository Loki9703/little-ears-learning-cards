"use client";

import { useEffect, useRef } from "react";
import BananaIllustration from "./BananaIllustration";
import CatIllustration from "./CatIllustration";
import DogIllustration from "./DogIllustration";
import AnimalIllustration from "./AnimalIllustration";
import FireRescueCircuit from "./FireRescueCircuit";
import VehicleCircuit, { circuitVehicles } from "./VehicleCircuit";
import VehicleJourney, { vehicleJourneys } from "./VehicleJourney";
import DinosaurIllustration from "./DinosaurIllustration";
import NotoLottieAnimation from "./NotoLottieAnimation";
import TyrannosaurusIllustration from "./TyrannosaurusIllustration";
import TrainIllustration from "./TrainIllustration";
import ExcavatorIllustration from "./ExcavatorIllustration";
import ForkliftIllustration from "./ForkliftIllustration";
import AirplaneIllustration from "./AirplaneIllustration";
import { hasGsapAnimalTimeline, useGsapAnimalTimeline } from "./useGsapAnimalTimeline";

type ModelCategory = "animals" | "vehicles" | "fruits" | "dinosaurs";

type Props = {
  category: ModelCategory;
  name: string;
  fallbackEmoji: string;
  motion: string;
  isActive: boolean;
  motionCycle: number;
  motionVariant: number;
  playStage: "name" | "sound" | "lesson" | null;
};

const illustrationByName: Record<string, string> = {
  小狗: "dog",
  小猫: "cat",
  小鸭: "duck",
  小牛: "cow",
  小羊: "sheep",
  小鸟: "bird",
  大公鸡: "rooster",
  小猪: "pig",
  小马: "horse",
  小青蛙: "frog",
  大象: "elephant",
  狮子: "lion",
  小兔子: "rabbit",
  小乌龟: "turtle",
  小鱼: "fish",
  小猴子: "monkey",
  小熊: "bear",
  大熊猫: "panda",
  蝴蝶: "butterfly",
  小蜜蜂: "bee",
  小汽车: "car",
  公交车: "bus",
  消防车: "firetruck",
  火车: "train",
  挖掘机: "excavator",
  叉车: "forklift",
  飞机: "airplane",
  救护车: "ambulance",
  警车: "policecar",
  摩托车: "motorcycle",
  自行车: "bicycle",
  轮船: "ship",
  直升机: "helicopter",
  出租车: "taxi",
  货车: "truck",
  滑板: "skateboard",
  蒸汽火车: "locomotive",
  拖拉机: "tractor",
  赛车: "racecar",
  帆船: "sailboat",
  苹果: "apple",
  香蕉: "banana",
  橙子: "orange",
  西瓜: "watermelon",
  草莓: "strawberry",
  葡萄: "grape",
  梨: "pear",
  桃子: "peach",
  菠萝: "pineapple",
  芒果: "mango",
  猕猴桃: "kiwi",
  樱桃: "cherry",
  蓝莓: "blueberry",
  柠檬: "lemon",
  甜瓜: "melon",
  牛油果: "avocado",
};

const dinosaurIllustrationByName: Record<string, string> = {
  霸王龙: "tyrannosaurus",
  三角龙: "triceratops",
  腕龙: "brachiosaurus",
  剑龙: "stegosaurus",
  迅猛龙: "velociraptor",
  甲龙: "ankylosaurus",
  副栉龙: "parasaurolophus",
  棘龙: "spinosaurus",
  无齿翼龙: "pteranodon",
  雷龙: "brontosaurus",
  梁龙: "diplodocus",
  异特龙: "allosaurus",
  双冠龙: "dilophosaurus",
  食肉牛龙: "carnotaurus",
  禽龙: "iguanodon",
  肿头龙: "pachycephalosaurus",
  镰刀龙: "therizinosaurus",
  鸭嘴龙: "hadrosaurus",
  恐爪龙: "deinonychus",
  阿根廷龙: "argentinosaurus",
};

const notoAnimationByName: Record<string, string> = {
  小鸟: "bird",
  大公鸡: "rooster",
  小猪: "pig",
  小马: "horse",
  小青蛙: "frog",
  狮子: "lion",
  小兔子: "rabbit",
  小乌龟: "turtle",
  小鱼: "fish",
  小猴子: "monkey",
  小熊: "bear",
  大熊猫: "panda",
  蝴蝶: "butterfly",
  小蜜蜂: "bee",
  火车: "train",
  飞机: "airplane",
  摩托车: "motorcycle",
  自行车: "bicycle",
  出租车: "taxi",
  货车: "truck",
  滑板: "skateboard",
  蒸汽火车: "locomotive",
  拖拉机: "tractor",
  赛车: "racecar",
  帆船: "sailboat",
  苹果: "apple",
  橙子: "orange",
  西瓜: "watermelon",
  草莓: "strawberry",
  葡萄: "grape",
  梨: "pear",
  菠萝: "pineapple",
  芒果: "mango",
  猕猴桃: "kiwi",
  樱桃: "cherry",
  蓝莓: "blueberry",
  柠檬: "lemon",
  甜瓜: "melon",
  牛油果: "avocado",
};

const dustyMotions = new Set(["run", "gallop", "drive", "zip", "pedal", "stomp", "charge", "prowl", "club", "sail-stride"]);
const airyMotions = new Set(["fly", "soar", "hover", "glide"]);
const wateryMotions = new Set(["waddle", "leap", "sail"]);
const fruityMotions = new Set(["roll", "peel", "split", "jiggle", "sway", "pop", "bounce"]);

const animalContextByName: Record<string, "garden" | "farm" | "pond" | "savanna"> = {
  小鸭: "pond",
  小牛: "farm",
  小羊: "farm",
  大象: "savanna",
  小鸟: "garden",
  大公鸡: "farm",
  小猪: "farm",
  小马: "farm",
  小青蛙: "pond",
  狮子: "savanna",
  小兔子: "garden",
  小乌龟: "pond",
  小鱼: "pond",
  小猴子: "garden",
  小熊: "savanna",
  大熊猫: "garden",
  蝴蝶: "garden",
  小蜜蜂: "garden",
};

const vehicleContextByName: Record<string, "road" | "construction" | "sky"> = {
  飞机: "sky",
  滑板: "road",
  拖拉机: "construction",
  赛车: "road",
};

function Dots({ className }: { className: string }) {
  return <span className={className} aria-hidden="true"><i /><i /><i /></span>;
}

export default function AnimatedLearningScene({ category, name, fallbackEmoji, motion, isActive, motionCycle, motionVariant, playStage }: Props) {
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const illustration = illustrationByName[name];
  const dinosaurIllustration = dinosaurIllustrationByName[name];
  const assetSlug = dinosaurIllustration ?? illustration;
  const src = dinosaurIllustration ? `/illustrations/dinosaurs/${dinosaurIllustration}.webp` : illustration ? `/illustrations/${illustration}.svg` : "";
  const notoAnimation = notoAnimationByName[name];
  const animatedSrc = notoAnimation ? `/animations/noto/${notoAnimation}.json` : "";
  const animalContext = animalContextByName[name];
  const journey = vehicleJourneys[name];
  const vehicleContext = journey?.scene === "water" ? undefined : journey?.scene ?? vehicleContextByName[name];
  const isDog = name === "小狗";
  const circuitVehicle = circuitVehicles[name];
  const isCat = name === "小猫";
  const isTyrannosaurus = name === "霸王龙";
  const isTrain = name === "火车" || name === "蒸汽火车";
  const isFiretruck = name === "消防车";
  const hasCircuit = !!circuitVehicle || isFiretruck;
  const isExcavator = name === "挖掘机";
  const isForklift = name === "叉车";
  const isAirplane = name === "飞机";
  const isBanana = name === "香蕉";
  const isWatermelon = name === "西瓜";
  const isSplitFruit = motion === "split";
  const isElephant = name === "大象";
  const wideScene = isDog || isCat || hasCircuit || isForklift || isExcavator || !!journey;
  const isDinosaur = category === "dinosaurs";
  const hasGsapMotion = hasGsapAnimalTimeline(name);
  const animationSetKey = hasGsapMotion || category === "animals" || isDinosaur || isTrain || isExcavator || isForklift || isAirplane ? name : `${name}-${motionCycle}-${isActive ? "play" : "rest"}`;

  useGsapAnimalTimeline(sceneRef, { name, isActive, motionCycle, motionVariant });

  useEffect(() => {
    if (!isActive || isFiretruck || journey) return;
    // Replay CSS gestures without replacing the loaded artwork or Lottie player.
    sceneRef.current?.getAnimations({ subtree: true }).forEach((animation) => { animation.currentTime = 0; });
  }, [name, isActive, motionCycle, isFiretruck, journey]);

  return (
    <div ref={sceneRef} className={`flat-scene flat-scene-${category} scene-${assetSlug ?? "fallback"} variant-${motionVariant} stage-${playStage ?? (isActive ? "action" : "idle")}${wideScene ? " wide-scene" : ""}${hasCircuit ? " circuit-scene" : ""}${animatedSrc ? " has-noto-animation" : ""}${hasGsapMotion ? " has-gsap-motion" : ""}${isActive ? " is-active" : ""}`} aria-label={`${name}的二维卡通动画`}>
      {!hasCircuit && !isForklift && !isExcavator && !journey && <>
        <span className="flat-halo" aria-hidden="true" />
        <span className="flat-shadow" aria-hidden="true" />
      </>}
      {isForklift && <span className="forklift-dock" aria-hidden="true"><i /><i /></span>}
      {isDog && (
        <span className="dog-meadow" aria-hidden="true">
          <i className="grass grass-one" /><i className="grass grass-two" /><i className="grass grass-three" />
          <i className="dog-ball" />
        </span>
      )}
      {isCat && (
        <span className="cat-playground" aria-hidden="true">
          <i className="cat-cushion" />
          <i className="yarn-ball"><span className="yarn-spool"><b /><b /></span></i>
          <i className="cat-butterfly"><b /><b /></i>
        </span>
      )}
      {isTrain && (
        <span className="train-world" aria-hidden="true">
          <i className="train-hill hill-one" /><i className="train-hill hill-two" />
          <i className="train-tree tree-one" /><i className="train-tree tree-two" />
          <i className="train-track" />
        </span>
      )}
      {animalContext && (
        <span className={`noto-context animal-context context-${animalContext}`} aria-hidden="true">
          <i className="context-ground" />
          <i className="context-prop context-prop-one" />
          <i className="context-prop context-prop-two" />
          <span className="context-particles"><i /><i /><i /></span>
        </span>
      )}
      {vehicleContext && (
        <span className={`noto-context vehicle-context context-${vehicleContext}`} aria-hidden="true">
          <i className="context-ground" />
          <i className="context-prop context-prop-one" />
          <i className="context-prop context-prop-two" />
          <span className="context-particles"><i /><i /><i /></span>
        </span>
      )}
      {category === "fruits" && (
        <span className="fruit-table" aria-hidden="true">
          <i className="fruit-plate" />
          <i className="fruit-leaf" />
          <i className="fruit-napkin" />
          <span className="fruit-glints"><i>✦</i><i>✦</i><i>✦</i></span>
        </span>
      )}
      {isDinosaur && (
        <span className="dinosaur-world" aria-hidden="true">
          <i className="dino-hill dino-hill-one" />
          <i className="dino-hill dino-hill-two" />
          <i className="dino-fern dino-fern-one" />
          <i className="dino-fern dino-fern-two" />
          <i className="dino-rock dino-rock-one" />
          <i className="dino-rock dino-rock-two" />
          <span className="dino-clouds"><i /><i /></span>
        </span>
      )}
      {journey ? <VehicleJourney key={name} journey={journey} src={src} animatedSrc={animatedSrc} isActive={isActive} playKey={motionCycle} />
        : isFiretruck ? <FireRescueCircuit isActive={isActive} playKey={motionCycle} /> : circuitVehicle ? <VehicleCircuit key={circuitVehicle} vehicle={circuitVehicle} /> : <span className="flat-animation-set" key={animationSetKey}>
        <span className={`main-emoji flat-art art-${assetSlug ?? "fallback"}`} aria-hidden="true">
          {category === "animals" ? (
            <AnimalIllustration name={name} isActive={isActive} playKey={motionCycle} variant={motionVariant}>
              {isDog ? <DogIllustration /> : isCat ? <CatIllustration /> : animatedSrc ? (
                <NotoLottieAnimation animationSrc={animatedSrc} fallbackSrc={src} isPlaying={isActive} playKey={motionCycle} idlePlayback />
              ) : <img className="flat-illustration" src={src} alt="" draggable={false} />}
            </AnimalIllustration>
          ) : isTyrannosaurus ? (
            <TyrannosaurusIllustration isActive={isActive} playKey={motionCycle} variant={motionVariant} playStage={playStage} />
          ) : dinosaurIllustration ? (
            <DinosaurIllustration slug={dinosaurIllustration} isActive={isActive} playKey={motionCycle} variant={motionVariant} playStage={playStage} />
          ) : isAirplane ? (
            <AirplaneIllustration isActive={isActive} playKey={motionCycle} />
          ) : isExcavator ? (
            <ExcavatorIllustration isActive={isActive} playKey={motionCycle} />
          ) : isForklift ? (
            <ForkliftIllustration isActive={isActive} playKey={motionCycle} />
          ) : isTrain ? (
            <TrainIllustration fallbackSrc={src} isActive={isActive} playKey={motionCycle} />
          ) : isBanana ? (
            <BananaIllustration />
          ) : src ? (
            animatedSrc ? (
              <NotoLottieAnimation
                animationSrc={animatedSrc}
                fallbackSrc={src}
                isPlaying={isActive}
                playKey={motionCycle}
              />
            ) : <img className="flat-illustration" src={src} alt="" draggable={false} />
          ) : <span className="flat-fallback">{fallbackEmoji}</span>}
        </span>

        <span className="motion-effects" aria-hidden="true">
          {dustyMotions.has(motion) && !isForklift && <Dots className="dust-puffs" />}
          {motion === "spray" && <Dots className={`water-stream ${isElephant ? "elephant-water" : ""}`} />}
          {motion === "chug" && !isTrain && <Dots className="smoke-puffs" />}
          {motion === "dig" && !isExcavator && <Dots className="dirt-puffs" />}
          {airyMotions.has(motion) && <Dots className="air-lines" />}
          {(fruityMotions.has(motion) || ["play", "jump", "bounce", "flap"].includes(motion)) && (
            <span className="motion-sparkles"><i>✦</i><i>✦</i><i>✦</i></span>
          )}
          {isDog && <Dots className="paw-trail" />}
          {motion === "roar" && <span className="roar-rings"><i /><i /><i /></span>}
          {motion === "sniff" && <span className="scent-curls"><i>﹏</i><i>﹏</i><i>﹏</i></span>}
          {wateryMotions.has(motion) && <span className="ripple-set"><i /><i /><i /></span>}
          {isDinosaur && motion !== "glide" && <span className="dino-footprints"><i /><i /><i /></span>}
          {isDinosaur && ["graze", "crest-call"].includes(motion) && <span className="dino-leaves"><i>●</i><i>●</i><i>●</i></span>}
          {isWatermelon && !animatedSrc && (
            <span className="watermelon-open">
              <i className="melon-half melon-left"><b /><b /><b /></i>
              <i className="melon-half melon-right"><b /><b /><b /></i>
            </span>
          )}
          {isSplitFruit && src && !isWatermelon && (
            <span className="split-reveal">
              <img className="split-copy split-left" src={src} alt="" draggable={false} />
              <img className="split-copy split-right" src={src} alt="" draggable={false} />
            </span>
          )}
        </span>
      </span>}
      <span className="model-2d-badge" aria-hidden="true">{isDinosaur ? "恐龙动画" : category === "animals" ? "动物动画" : animatedSrc ? "官方动态" : "2D 动画"}</span>
    </div>
  );
}
