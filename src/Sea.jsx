import React from "react";
import { Fish } from "./Fish";
import "./sea.css";

export function Sea({ hasItems, review }) {
  const wish = review ? "하트" : hasItems ? "쇼핑백" : "물음표";
  return (
    <div
      className="sea"
      role="img"
      aria-label={`물방울 속 ${wish}을 바라보는 멸치`}
    >
      <img className="reef" src="/sea.svg" alt="" />
      <Fish className="swimmer" />
      {review || hasItems ? (
        <img
          className="wish"
          src={review ? "/heart.svg" : "/satchel.svg"}
          alt=""
        />
      ) : (
        <span className="wish">?</span>
      )}
      <svg
        className="jelly"
        viewBox="0 0 84 88"
        fill="none"
        stroke="#182436"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <g className="tentacles">
          <path d="M19 47C8 60 29 61 17 72M34 44C21 62 46 66 33 81M49 46C38 59 60 67 49 77M63 43C55 58 73 58 65 69" />
        </g>
        <path
          fill="#ffa6b5"
          d="M6 44C3 24 19 7 38 6C61 4 78 22 77 44Q74 59 59 50Q49 59 40 50Q29 60 21 50Q10 57 6 44Z"
        />
        <path d="M16 29Q18 21 27 18" stroke="#ffdae0" strokeWidth="5" />
        <path d="M30 33v3M52 33v3" strokeWidth="5" />
        <path d="M20 41h6M57 41h6" stroke="#f06f8c" strokeWidth="5" />
      </svg>
    </div>
  );
}
