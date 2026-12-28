// 큰 아키텍처 맵 — 항목별로 직접 배치한 SVG
(function(){
  const T=(x,y,s,c,a)=>`<text x="${x}" y="${y}" class="${c||'at'}"${a?` text-anchor="${a}"`:''}>${s}</text>`;
  const zone=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" class="az ${c}"/>`;
  const badge=(x,y,s,c,title,sub)=>`<rect x="${x}" y="${y}" width="50" height="22" rx="11" class="ab ${c}"/>${T(x+25,y+15.5,s,'abt','middle')}${T(x+60,y+16.5,title,'ath')}${sub?T(x,y+40,sub,'as'):''}`;
  const box=(x,y,w,h,a,b,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" class="ax ${c||''}"/>${T(x+w/2,y+h/2-3,a,'abh','middle')}${T(x+w/2,y+h/2+16,b,'as','middle')}`;
  const line=(d,c,o)=>`<path d="${d}" class="al ${c}" marker-end="url(#am-${c.split(' ')[0]})"${o&&o.bi?` marker-start="url(#am-${c.split(' ')[0]})"`:''}/>`;
  const num=(x,y,n,c)=>`<circle cx="${x}" cy="${y}" r="10" class="ab ${c}"/>${T(x,y+4.3,n,'abt','middle')}`;
  const lab=(x,y,s,a)=>T(x,y,s,'ae',a);
  function table(x,y,w,name,cols,rows,cap){
    const rh=24,h=30+rh*(rows.length+1), cw=cols.map(c=>c[1]*w); let s=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" class="att"/>${T(x+10,y+20,name,'atn')}`;
    [cols.map(c=>c[0]),...rows].forEach((r,i)=>{ const yy=y+30+rh*i; s+=`<path d="M${x} ${yy} h${w}" class="atl"/>`; let cx=x; r.forEach((v,j)=>{ const m=/^(\w+)!(\w+)$/.exec(v); s+=T(cx+9,yy+16.5,m?m[2]:v,i?(m?'atc '+m[1]:'atc'):'atk'); cx+=cw[j]; }); });
    return s+(cap?T(x+2,y+h+17,cap,'as'):'');
  }
  const heads=['s1','s2','s3'].map(c=>`<marker id="am-${c}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="af ${c}"/></marker>`).join('');

  const pay=()=>`<svg viewBox="0 40 1160 752" class="arch" role="img" aria-label="결제 처리 아키텍처"><defs>${heads}</defs>
    ${zone(190,84,340,178,'z1')}${zone(550,84,370,178,'z2')}${zone(190,300,730,272,'zd')}${zone(190,598,730,186,'z3')}${zone(960,84,190,700,'zx')}
    ${badge(204,96,'1단계','s1','결제 시작','요청을 식별하고 결제 금액을 확정한다')}
    ${badge(564,96,'2단계','s2','승인','선점에 성공한 요청만 PG에 승인을 보낸다')}
    ${badge(204,610,'3단계','s3','미확정 결제 정리','미완료 상태를 남기지 않는다')}
    ${T(206,558,'MySQL','ath')}${T(270,558,'표 안의 값은 예시','as')}
    ${T(976,108,'외부 PG사','ath')}

    <rect x="10" y="120" width="150" height="150" rx="10" class="ax"/><path d="M10 144 h150" class="atl"/>
    <circle cx="24" cy="132" r="3.5" class="ad"/><circle cx="36" cy="132" r="3.5" class="ad"/><circle cx="48" cy="132" r="3.5" class="ad"/>
    ${T(85,166,'회원 브라우저','as','middle')}${T(85,192,'81,000원','abig','middle')}${T(85,211,'할인 적용 금액','as','middle')}
    <rect x="35" y="226" width="100" height="28" rx="7" class="ab s1"/>${T(85,244.5,'결제하기','abt','middle')}
    <rect x="10" y="478" width="150" height="96" rx="10" class="ax"/>${T(85,501,'결제 결과 화면','abh','middle')}${T(85,522,'완료 · 실패','as','middle')}${T(85,540,'확인 중이면','as','middle')}${T(85,558,'재결제 차단 안내','as','middle')}

    ${box(212,165,150,64,'결제 API','서버에서 금액 재계산','b1')}
    ${box(392,165,122,64,'할인 포트','할인 정책 4종','b1')}
    ${box(568,165,156,64,'승인 직전 확인','정원 · 금액 · 쿠폰','b2')}
    ${box(752,165,150,64,'승인 요청','DB 트랜잭션 밖에서 호출','b2')}
    ${box(975,122,160,46,'결제창','카드 인증','')}
    ${box(975,176,160,46,'승인 API','승인 · 거절 · 무응답','')}
    ${box(975,712,160,56,'조회 · 취소 API','실제 승인 여부 확인','')}
    <rect x="975" y="318" width="160" height="150" rx="9" class="acall"/>
    ${T(1055,342,'응답이 불확실하면','abh','middle')}${T(1055,366,'실패로 단정하지 않고','as','middle')}${T(1055,385,'NEEDS_CHECK로 저장','atc warn','middle')}${T(1055,412,'시간 초과 · 응답 없음','as','middle')}${T(1055,430,'결과 불일치 · 저장 실패','as','middle')}${T(1055,448,'서버 재시작','as','middle')}

    ${table(205,344,160,'payment_request_key',[['요청 키',.5],['결제',.5]],[['a1f3…','P-1024'],['7c2e…','P-1025']],'회원 + 요청 키가 기본 키')}
    ${table(385,344,205,'payment',[['결제',.36],['상태',.64]],[['P-1024','ok!PAID'],['P-1025','info!APPROVING'],['P-1026','warn!NEEDS_CHECK']],'')}
    ${table(610,344,140,'payment_discount',[['종류',.5],['할인',.5]],[['프로모션','-10,000'],['쿠폰','-9,000']],'결제 시작 시점의 할인')}
    ${table(776,344,136,'coupon',[['쿠폰',.38],['상태',.62]],[['C-301','ok!USED'],['C-302','AVAILABLE']],'실패하면 사용 전으로')}
    <path d="M590 406 H610" class="al s1 plain"/>
    <rect x="385" y="498" width="365" height="56" rx="9" class="atx"/>${T(567,521,'결제 확정 트랜잭션','abh','middle')}${T(567,541,'PAID 저장 + 수강 신청 생성을 함께 커밋','as','middle')}

    ${box(210,672,170,64,'만료 스케줄러','60초마다 · 10분 지난 대기 건','b3')}
    ${box(410,672,220,64,'재조회 · 망취소 작업','30초마다 · 2분 넘게 멈춘 승인 건','b3')}
    ${box(690,672,210,64,'관리자 처리','자동 정리 뒤 남은 건 재조회','b3')}

    ${line('M160 197 H212','s1')}${num(186,197,'1','s1')}
    ${line('M362 197 H392','s1',{bi:1})}
    ${line('M250 229 V344','s1')}${lab(256,286,'중복 요청 확인')}
    ${line('M340 229 V272 H440 V344','s1')}${num(400,272,'2','s1')}${lab(446,292,'금액 · 할인 저장')}
    ${line('M85 120 V62 H1110 V122','s1 thick')}${num(330,62,'3','s1')}${lab(346,57,'결제창에서 카드 인증')}
    ${line('M975 145 H646 V165','s2')}${num(880,145,'4','s2')}
    ${line('M724 197 H752','s2')}
    ${line('M600 229 V285 H560 V344','s2')}${num(600,258,'5','s2')}${lab(614,277,'READY → APPROVING')}
    ${line('M700 229 V244 H845 V344','s2')}${lab(851,292,'쿠폰 선점')}
    ${line('M902 197 H975','s2 thick',{bi:1})}${num(938,197,'6','s2')}
    ${line('M765 229 V526 H750','s2')}${num(765,478,'7','s2')}
    ${line('M385 526 H160','s2')}${num(224,526,'8','s2')}
    ${line('M380 704 H395 V588 H375 V418 H385','s3 dash')}${lab(367,592,'EXPIRED','end')}
    ${line('M520 672 V554','s3')}${lab(528,592,'승인 확인되면 확정')}
    ${line('M570 736 V758 H975','s3 thick')}${lab(655,775,'PG 재조회 · 망취소')}
    <path d="M795 736 V758" class="al s3 plain"/>
    ${line('M690 700 H630','s3 dash')}
  </svg>`;
  window.PF_ARCH={pay};
})();
