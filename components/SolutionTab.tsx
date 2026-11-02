import React from "react";
import { TrendingUp, Building2, MessageSquare } from "lucide-react";
import { CommunityPost } from "../types/farm";

interface SolutionTabProps {
  selectedSigungu: string;
  selectedSido: string;
  communityPosts: CommunityPost[];
}

export default function SolutionTab({ selectedSigungu, selectedSido, communityPosts }: SolutionTabProps) {
  return (
    <div className="space-y-10">
      <div className="border-b border-slate-200 pb-3">
        <h2 className="text-2xl font-black text-slate-900">확장 솔루션 (시세·보조금·커뮤니티)</h2>
        <p className="text-xs text-slate-500 mt-1">실시간 농산물 도매 시세, 맞춤형 농업 보조금 정보, 이웃 농가 품앗이/농기계 공유판입니다.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600" /> 실시간 도매 시세 (aT)
              </h3>
              <span className="text-[10px] text-slate-400">전국 도매시장 평균</span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3 bg-slate-50 rounded-2xl flex justify-between items-center">
                <div>
                  <div className="font-extrabold text-slate-800">산딸기 (1kg 상품)</div>
                  <div className="text-[10px] text-slate-400">직거래 권장가: 22,000원</div>
                </div>
                <div className="text-right">
                  <div className="font-black text-emerald-600">18,500 원</div>
                  <div className="text-[10px] text-emerald-600 font-bold">▲ 5.2%</div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-2xl flex justify-between items-center">
                <div>
                  <div className="font-extrabold text-slate-800">한지형 마늘 (1kg)</div>
                  <div className="text-[10px] text-slate-400">직거래 권장가: 8,500원</div>
                </div>
                <div className="text-right">
                  <div className="font-black text-rose-500">6,800 원</div>
                  <div className="text-[10px] text-rose-500 font-bold">▼ 1.1%</div>
                </div>
              </div>
            </div>
          </div>
          <div className="text-[11px] text-slate-500 bg-slate-100 p-3 rounded-xl text-center">💡 직거래 판매 시 도매시세보다 약 20~30% 높게 책정하는 것이 적정합니다.</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <Building2 className="w-4 h-4 text-amber-500" /> 지자체 맞춤 농업 보조금
              </h3>
              <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full">신청가능 3건</span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3 bg-amber-50/60 border border-amber-200/60 rounded-2xl space-y-1">
                <div className="flex justify-between font-bold text-slate-800">
                  <span>스마트팜 ICT 시설 현대화 지원</span>
                  <span className="text-amber-700">최대 1,500만원</span>
                </div>
                <div className="text-[10px] text-slate-500 flex justify-between">
                  <span>{selectedSigungu} 농업기술센터</span>
                  <span className="text-rose-600 font-bold">마감 D-5</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1">
                <div className="flex justify-between font-bold text-slate-800">
                  <span>유기질 비료 및 영농자재 구매 지원</span>
                  <span className="text-emerald-600">50% 자부담 지원</span>
                </div>
                <div className="text-[10px] text-slate-500 flex justify-between">
                  <span>{selectedSido} 농축산유통국</span>
                  <span>상시 접수</span>
                </div>
              </div>
            </div>
          </div>

          <button onClick={() => alert("맞춤 보조금 안내서가 발송되었습니다.")} className="w-full py-2.5 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800 transition cursor-pointer">
            전체 맞춤 보조금 조회
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-blue-600" /> 이웃 마을 공유 & 품앗이
              </h3>
              <button onClick={() => alert("글쓰기 모달 실행")} className="text-xs text-blue-600 font-bold hover:underline cursor-pointer">
                + 글쓰기
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              {communityPosts.map((post) => (
                <div key={post.id} className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl space-y-1">
                  <div className="flex justify-between text-[10px]">
                    <span className="bg-blue-100 text-blue-800 font-bold px-2 py-0.5 rounded">{post.category}</span>
                    <span className="text-slate-400">{post.author}</span>
                  </div>
                  <div className="font-bold text-slate-800">{post.title}</div>
                  <div className="text-[10px] text-slate-500">{post.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <button onClick={() => alert("품앗이 신청 페이지로 이동합니다.")} className="w-full py-2.5 bg-blue-50 text-blue-700 font-bold text-xs rounded-xl hover:bg-blue-100 transition cursor-pointer">
            품앗이 / 농기계 공유 신청하기
          </button>
        </div>
      </div>
    </div>
  );
}
