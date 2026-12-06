# junho.art

> 컴퓨터공학 전공 학부생 **허준호의 연구 포트폴리오 웹사이트**입니다. → [junho.art](https://junho.art)

## 1. 소개

관심 있는 연구, 배우고 있는 것, 해 온 프로젝트를 한곳에서 정직하게 보여 주기 위해 만들었습니다.

## 2. 목표

- 한국어·영어로 같은 내용을 보여 주는 포트폴리오
- GitHub 프로젝트를 따로 손대지 않아도 최신 상태로 유지
- 휴대폰부터 데스크톱까지 어디서나 잘 보이는 화면

## 3. 구현 과정

1. **화면**: 프레임워크 없이 HTML, CSS, JavaScript로 반응형 페이지를 만들었습니다.
2. **프로젝트 자동 갱신**: Oracle VM에서 30분마다 Node.js 스크립트가 GitHub GraphQL API로 고정(pin)한 저장소 목록을 가져오고, 사이트가 이를 카드로 보여 줍니다.
3. **이메일 서명 도구**: `signature.html`에서 이메일 서명과 명함 이미지를 만들 수 있게 했습니다.

## 4. 결과

![junho.art 미리보기](img/og_preview.png)

GitHub에서 저장소를 고정하기만 하면 사이트의 프로젝트 목록이 자동으로 바뀌는 한/영 포트폴리오를 운영하고 있습니다.

## 5. 고찰

직접 서버를 운영하면서 캐시, 배포, 자동 동기화처럼 화면 뒤에서 일어나는 일들을 배울 수 있었습니다.

<details>
<summary>서버 설정</summary>

```bash
*/30 * * * * GITHUB_TOKEN="..." node /path/to/update_pinned.js /path/to/web_root/pinned-repos.json >> /path/to/cron_log.log 2>&1
```
</details>

© 허준호 (4season). All Rights Reserved.
