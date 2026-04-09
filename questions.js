(async () => {
  const results = [];
  const delay = (ms) => new Promise(r => setTimeout(r, ms));

  for (let i = 1; i <= 20; i++) {
    await delay(10);
    const proseElements = document.querySelectorAll('.prose p');
    let questionText = '';    
    if (proseElements.length > 0) {
      questionText = proseElements[0].innerText.trim();
    }
    questionText = questionText
      .replace(/^Câu\s*\d+\s*/i, '')
      .replace(/Trắc nghiệm\s*:*/i, '')
      .replace(/\s*:\s*/, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    
    if (questionText) {
      questionText = `Câu hỏi ${i}: ${questionText}`;
    }
    const answers = Array.from(
      document.querySelectorAll('div.relative.flex.items-center.space-x-2.p-2.border.rounded-lg')
    ).map((div) => {
      const label = div.querySelector('span.text-sm.font-medium')?.innerText.trim() || '';
      const textEl = div.querySelector('div.flex-1.min-w-0');
      const text = textEl ? textEl.innerText.trim() : '';     
      return `${label} ${text}`.trim();
    });

    if (questionText) {
      results.push({
        id: i,
        question: questionText,
        options: answers
      });
      console.log(`ok ${i}`);
    } else {
      console.log(`skip ${i} - Không tìm thấy nội dung câu hỏi`);
    }

    const nextBtn = [...document.querySelectorAll("button")].find(b => /Câu tiếp|Next/i.test(b.innerText));
    if (nextBtn) {
        nextBtn.click();
        await delay(500); 
    } else {
        console.log("Không tìm thấy nút Next, kết thúc vòng lặp.");
        break;
    }
  }
  const blob = new Blob([JSON.stringify(results, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "questions.json";
  a.click();
})();
