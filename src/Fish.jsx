import React, { useState } from "react";
import { X } from "lucide-react";
import "./fish.css";

const captions = {
  active: "살까, 말까?",
  bought: "구매했어요",
  passed: "이번엔 안 샀어요",
};
const descriptions = {
  active: "눈을 깜빡이며 고개를 갸웃하는 멸치",
  bought: "하트 눈으로 쇼핑백을 들고 뛰는 멸치",
  passed: "눈을 감고 동전을 안는 멸치",
};

function Face({ mood }) {
  return (
    <>
      {mood === "active" ? (
        <>
          <g className="fish-blink">
            <path
              fill="white"
              strokeWidth="5"
              d="M92 161Q81 139 88 114C92 100 106 84 115 81Q140 72 157 84Q171 93 169 119C168 137 156 153 143 158Q108 171 92 161Z"
            />
            <g className="fish-gaze" stroke="none">
              <path
                fill="#090909"
                d="M101 148Q95 130 106 118Q118 103 135 112Q147 127 135 142Q124 157 101 148Z"
              />
              <path
                fill="white"
                d="M115 125Q133 108 130 121L123 131Q119 132 115 125Z"
              />
            </g>
          </g>
          <path
            className="fish-brow"
            strokeWidth="10"
            fill="none"
            d="M91 70Q109 51 126 59"
          />
        </>
      ) : (
        <>
          <ellipse
            cx="186"
            cy="147"
            rx="32"
            ry="16"
            stroke="none"
            fill="#ff9893"
          />
          {mood === "bought" ? (
            <>
              <path
                className="fish-heart"
                fill="#ff5364"
                strokeWidth="8"
                d="M128 164C44 112 94 47 128 90C169 42 210 111 128 164Z"
              />
            </>
          ) : (
            <>
              <path strokeWidth="13" fill="none" d="M90 111Q118 154 156 109" />

              <path
                strokeWidth="5"
                stroke="#da605c"
                d="m172 150 6-10m10 11 6-10"
              />
            </>
          )}
        </>
      )}
      <path
        d="M235 89C269 109 259 161 191 170C247 154 260 115 235 89Z"
        strokeWidth="4"
      />
    </>
  );
}

function Prize({ bought }) {
  return (
    <>
      <g className="fish-prize">
        {bought ? (
          <image href="/satchel.svg" x="6" y="215" width="234" height="248" />
        ) : (
          <g strokeWidth="11">
            <circle cx="135" cy="341" r="108" fill="#ed9e27" />
            <circle cx="124" cy="332" r="104" fill="#ffda58" />
            <path
              fill="none"
              d="M57 307Q75 254 137 253"
              stroke="#fff4b4"
              strokeWidth="14"
            />
            <path
              fill="none"
              strokeWidth="15"
              d="M74 296L97 375L124 299L148 375L172 296M67 332H178"
            />
          </g>
        )}
      </g>
      <g className="fish-fin">
        <path
          fill="#989698"
          strokeWidth="12"
          d="M272 300Q239 308 194 324C146 337 172 410 258 361"
        />
        <path
          fill="none"
          strokeWidth="7"
          d="M178 339L206 338M180 358L206 352"
        />
      </g>
    </>
  );
}
function Effects({ mood }) {
  if (mood === "active")
    return (
      <g
        className="fish-question"
        stroke="#2560d4"
        strokeWidth="18"
        fill="none"
        transform="rotate(-14 -49 39)"
      >
        <path d="M-102 26C-95-32-8-20-28 27C-35 44-62 43-62 72" />
        <circle cx="-62" cy="106" r="4" fill="#2560d4" />
      </g>
    );
  return (
    <>
      <g className="fish-sparkles" fill="#ffd841" strokeWidth="7">
        <path d="M-54 214Q-51 258-15 263Q-53 268-54 305Q-60 267-92 263Q-56 256-54 214Z" />
        <path d="M413 96Q414 130 444 135Q414 140 413 175Q408 138 382 135Q408 132 413 96Z" />
      </g>
      {mood === "bought" ? (
        <>
          <image
            className="fish-pop"
            href="/heart.svg"
            x="-124"
            y="67"
            width="108"
            height="108"
          />
          <image
            className="fish-pop second"
            href="/heart.svg"
            x="315"
            y="-46"
            width="78"
            height="78"
          />
        </>
      ) : (
        <g
          className="fish-sigh"
          stroke="#5096de"
          fill="#e2f8ff"
          strokeWidth="7"
        >
          <circle cx="-53" cy="131" r="20" />
          <circle cx="-88" cy="62" r="31" />
        </g>
      )}
    </>
  );
}

export function Fish({ mood = "active", className = "" }) {
  return (
    <svg
      className={"fish fish-" + mood + " " + className}
      viewBox="0 0 370 576"
      role="img"
      aria-label={descriptions[mood]}
    >
      <g stroke="#090909" strokeLinejoin="round" strokeLinecap="round">
        <g className="fish-body">
          <g className="fish-tail" strokeWidth="14">
            <path
              fill="#989698"
              d="M161 458L145 468L70 510Q30 531 38 545Q44 551 83 541Q104 535 140 529L180 519Q212 517 240 524L260 530L309 547L342 563Q362 569 349 534L297 493Q270 470 255 467L245 474"
            />
            <path
              d="M88 538Q109 513 127 499M139 528Q145 512 159 494M197 517Q195 505 201 490M241 522L240 499M303 545L281 511"
              strokeWidth="11"
              fill="none"
            />
          </g>
          <path
            fill="#989698"
            strokeWidth="14"
            d="M161 458L177 432C204 389 209 370 212 300L212 218Q212 208 204 200Q182 181 151 188C116 195 91 210 62 210Q52 210 49 203L42 176C42 170 18 174 11 165Q10 151 23 122L31 94C45 72 58 56 80 42C102 25 119 21 140 17C166 12 183 9 204 14C249 23 277 47 305 81C321 102 337 134 338 159C341 217 342 253 323 308C312 344 298 374 280 404L253 454L245 474"
          />
          <path
            fill="#989698"
            stroke="none"
            d="M177 445L247 456L232 487L161 482Z"
          />
          <path d="M203 199Q214 205 219 216" fill="none" strokeWidth="14" />
          <Face mood={mood} />
          {mood !== "active" && <Prize bought={mood === "bought"} />}
        </g>
        <Effects mood={mood} />
      </g>
    </svg>
  );
}

export function Reaction({ mood, close }) {
  return (
    <div className={"reaction " + mood} role="status">
      <button onClick={close} aria-label="애니메이션 닫기" className="icon">
        <X size={19} />
      </button>
      <Fish mood={mood} />
      <h2>{captions[mood]}</h2>
      <p>
        {mood === "bought"
          ? "기록에서 만족도를 남길 수 있어요."
          : "기록에서 다시 볼 수 있어요."}
      </p>
    </div>
  );
}

export function Replay({ mood }) {
  const [play, repeat] = useState(0);
  return (
    <button
      className="fish-replay"
      onClick={() => repeat((n) => n + 1)}
      aria-label="캐릭터 애니메이션 다시 보기"
      title="다시 보기"
    >
      <Fish key={play} mood={mood} />
    </button>
  );
}
