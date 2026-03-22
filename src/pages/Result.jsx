import React, { useMemo, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { decodeData } from "../utils/b64";
import images from "../utils/Images.jsx";
import Present from "./Present.jsx";

const MBTI_IMAGES = {
  ENFJ: images.ENFJ,
  ENFP: images.ENFP,
  ENTJ: images.ENTJ,
  ENTP: images.ENTP,
  ESFJ: images.ESFJ,
  ESFP: images.ESFP,
  ESTJ: images.ESTJ,
  ESTP: images.ESTP,
  INFJ: images.INFJ,
  INFP: images.INFP,
  INTJ: images.INTJ,
  INTP: images.INTP,
  ISFJ: images.ISFJ,
  ISFP: images.ISFP,
  ISTJ: images.ISTJ,
  ISTP: images.ISTP,
};

const Result = () => {
  const KAKAO_KEY = "9501dcff2358acfe7aa7871bbe8bbf7d";
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const encoded = params.get("data") || "";
  const parsed = useMemo(() => decodeData(encoded), [encoded]);

  const mbti = parsed?.mbti?.toUpperCase?.();
  const imgSrc = mbti && MBTI_IMAGES[mbti];

  const didTest = sessionStorage.getItem("didTest") === "1";
  const isValid = !!mbti && !!imgSrc;

  const showPresent = didTest && isValid;

  const goStart = () => navigate("/");
  const making = () => navigate("/team");

  // 환경 감지 (카톡 인앱, iOS 여부)
  const ua = navigator.userAgent || "";
  const isIOS = /iP(hone|od|ad)/i.test(ua);
  const isKakaoInapp = /\bKAKAOTALK\b/i.test(ua) || /\bDaumApps\b/i.test(ua);

  const toAbsolute = (url) => new URL(url, window.location.origin).href;

  // 사진 저장 기능
  const handleSaveImage = async () => {
    if (!imgSrc || !mbti) return;

    const absoluteImgUrl = toAbsolute(imgSrc);

    // iOS/카톡 인앱: blob 다운로드 막힘 → 새 탭 열기
    if (isKakaoInapp || isIOS) {
      try {
        window.open(absoluteImgUrl, "_blank", "noopener");
      } catch {
        window.location.href = absoluteImgUrl;
      }
      alert(
        "이미지를 길게 눌러 '사진 저장' 또는 '다운로드'를 선택해 주세요 😊",
      );
      return;
    }

    // 일반 브라우저: 기존 방식
    try {
      const resp = await fetch(absoluteImgUrl, { mode: "cors" });
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `${mbti}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      window.open(absoluteImgUrl, "_blank", "noopener");
    }
  };

  // 카톡 공유하기
  useEffect(() => {
    if (!window.Kakao) {
      const script = document.createElement("script");
      script.src = "https://t1.kakaocdn.net/kakao_js_sdk/2.5.0/kakao.min.js";
      script.async = true;
      script.onload = () => {
        if (!window.Kakao.isInitialized()) {
          window.Kakao.init(KAKAO_KEY);
        }
      };
      document.head.appendChild(script);
    } else if (!window.Kakao.isInitialized()) {
      window.Kakao.init(KAKAO_KEY);
    }
  }, []);

  const handleKakaoShare = () => {
    if (!window.Kakao || !imgSrc) return;

    const absoluteImgUrl = toAbsolute(imgSrc);
    const shareUrl = window.location.href;
    const startUrl = window.location.origin + "/";

    window.Kakao.Share.sendDefault({
      objectType: "feed",
      content: {
        title: "✨ 나의 신데렐라 MBTI는?",
        description: `${mbti} 타입 신데렐라`,
        imageUrl: absoluteImgUrl,
        link: {
          mobileWebUrl: shareUrl,
          webUrl: shareUrl,
        },
      },
      buttons: [
        {
          title: "나도 테스트 해보기",
          link: {
            mobileWebUrl: startUrl,
            webUrl: startUrl,
          },
        },
      ],
    });
  };

  return (
    <div className="w-full min-h-screen flex flex-col items-center justify-center text-center bg-white">
      <div className="bg-[#C2F2FF] px-6 py-4 text-center w-full mt-10">
        <p className="UhBee text-sm text-gray-600 font-semibold">
          신데렐라 테스트 - 성결대학교 멋쟁이사자처럼 14기
        </p>
      </div>
      <div className="mt-2">
        <p className="text-[12px] Medium my-8">
          안녕하세요 🙇🏻 <br />
          성결대학교 멋쟁이사자처럼 14기 운영진입니다. <br />
          테스트에 참여해주셔서 감사합니다! <br /> <br />
          📌 상품 수령을 위해 필요한 학과 / 학번 / 이름을 아래 입력란에 작성해
          주세요. <br />
          작성 후 테스트 결과 화면을 보여주신 분께는 돌림판 이용권을 드립니다!{" "}
          <br /> <br />
          간단한 간식이 준비되어 있으니 많은 참여 부탁드립니다 💫
        </p>
      </div>
      {imgSrc ? (
        <img src={imgSrc} alt={mbti} className="w-[75%]" />
      ) : (
        <p className="text-gray-600">해당 MBTI 이미지가 없어요 😅</p>
      )}
      <div className="flex flex-col items-center gap-4 my-8">
        <button
          className="bg-[#2B2B2B] p-3 w-[190px] rounded-2xl text-white Medium text-[14px] cursor-pointer"
          onClick={goStart}>
          테스트 다시하기
        </button>
        <button
          className="bg-[#2B2B2B] p-3 w-[190px] rounded-2xl text-white Medium text-[14px] cursor-pointer"
          onClick={handleKakaoShare}>
          카카오톡 공유하기
        </button>
        <button
          className="bg-[#2B2B2B] p-3 w-[190px] rounded-2xl text-white Medium text-[14px] cursor-pointer"
          onClick={handleSaveImage}
          disabled={!imgSrc}>
          이미지로 저장하기
        </button>
        <button
          className="bg-[#2B2B2B] p-3 w-[190px] rounded-2xl text-white Medium text-[14px] cursor-pointer"
          onClick={making}>
          제작자
        </button>
      </div>

      {showPresent ? (
        <Present />
      ) : (
        <div className="bg-[#1C1C1C] text-white Medium text-[14px] rounded-xl px-10 py-8 mb-4">
          📌 테스트 참여자만 상품 수령이 가능해요.
          <div className="mt-5">
            <button
              onClick={goStart}
              className="bg-[#2E6DFF] p-3 w-[190px] rounded-2xl text-white Medium text-[12px] cursor-pointer">
              테스트 하러 가기 →
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Result;
