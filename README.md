# 부동산 인사이트 웹진, 깃허브 페이지에 올리는 법

처음 한 번만 1~5단계를 하고, 매주 새 호는 6단계만 하면 됩니다.

## 1. 깃허브 가입
github.com 에서 가입하고 로그인합니다. 아이디는 웹진 주소에 들어가니 짧고 읽기 쉬운 것으로 고르세요.
(주소 예: https://아이디.github.io/저장소이름/)

## 2. 저장소 만들기
1. 오른쪽 위 + 버튼 → New repository
2. Repository name: 예) weekly-realestate (영어 소문자와 - 만 쓰는 게 좋습니다)
3. Public 선택 (무료 계정은 공개 저장소여야 깃허브 페이지가 됩니다. 저장소의 파일도 누구나 볼 수 있습니다)
4. Create repository

## 3. 파일 올리기
1. 받은 site.zip 을 풉니다. site 폴더 안에 index.html, assets, issues 가 보입니다.
2. 저장소 첫 화면의 "uploading an existing file" 링크를 누릅니다.
3. site 폴더 "안의" index.html, assets 폴더, issues 폴더를 한꺼번에 끌어다 놓습니다. (site 폴더째 올리면 주소가 한 단계 깊어집니다)
4. 아래 Commit changes 를 누릅니다.

## 4. 깃허브 페이지 켜기
1. 저장소 위쪽 Settings → 왼쪽 메뉴 Pages
2. Build and deployment 의 Source: Deploy from a branch
3. Branch: main, 폴더: / (root) → Save

## 5. 주소 확인
1~3분 뒤 같은 Pages 화면 위쪽에 "Your site is live at ..." 주소가 나옵니다.
- 첫 화면(호 목록): https://아이디.github.io/저장소이름/
- 창간호: https://아이디.github.io/저장소이름/issues/2026-12-21/
- 특정 장으로 바로가기: 주소 끝에 #tools-dsr 처럼 장 이름을 붙입니다(웹진의 '공유' 버튼이 이 주소를 복사해 줍니다).

블로그 소개글의 "전체 보기" 자리에 창간호 주소를 넣으면 됩니다.

## 6. 다음 호 추가하기
1. 새 호 폴더(예: issues/2026-12-28/ 안에 index.html, data.js, og.png)를 받습니다.
2. 저장소에서 issues 폴더로 들어가 Add file → Upload files 로 새 날짜 폴더를 통째로 끌어다 놓고 Commit changes.
3. 첫 화면 index.html 을 열고 연필(Edit) 버튼을 누릅니다.
   - "최신 호" 블록의 주소·제목·요약·이미지 경로를 새 호로 바꿉니다.
   - "전체 호 목록"의 안내 주석 바로 아래에 새 호 li 한 줄을 붙여 넣습니다.
   - Commit changes.
4. 1~3분 뒤 첫 화면에 새 호가 보입니다. 안 보이면 브라우저 새로고침을 해 보세요.

## 참고
- 네이버 검색 노출: 네이버 서치어드바이저(searchadvisor.naver.com)에 사이트를 등록하면 웹진 페이지가 네이버 검색에 잡힐 가능성이 커집니다. 소유 확인은 "HTML 태그" 방식을 고르고, 받은 meta 태그 한 줄을 첫 화면 index.html 의 <head> 안에 붙여 넣으면 됩니다.
- 글꼴은 무료 공개 서버에서 불러오며, 불러오지 못해도 기기 기본 글꼴로 내용은 그대로 보입니다. 차트와 계산기는 외부 서버 없이 작동합니다.
- 링크 미리보기 이미지(og.png)는 주소가 정해진 뒤 전체 주소로 바꾸면 카카오톡·네이버에서 미리보기가 더 잘 뜹니다.
- 나중에 자기 도메인(예: mag.내도메인.kr)을 쓰고 싶으면 Pages 화면의 Custom domain 에 넣고, 도메인 업체에서 CNAME 을 아이디.github.io 로 설정하면 됩니다.
