(async () => {
  const results = [];
  const delay = (ms) => new Promise(r => setTimeout(r, ms));

  let currentQuestionIndex = 1;

  while (true) {
    await delay(200);
    let rawText = document.body.innerText;
    let questionType = "Không xác định";
    
    if (/Trắc nghiệm/i.test(rawText)) questionType = "Trắc nghiệm";
    else if (/Điền chỗ trống/i.test(rawText)) questionType = "Điền chỗ trống";
    else if (/Tự luận/i.test(rawText)) questionType = "Tự luận";
    else if (/Đúng sai/i.test(rawText)) questionType = "Đúng sai";

    const proseElements = document.querySelectorAll('.prose p, .prose div');
    let questionText = '';
    if (proseElements.length > 0) {
      questionText = Array.from(proseElements).map(el => el.innerText.trim()).join('\n');
    } else {
      const prose = document.querySelector('.prose');
      if (prose) questionText = prose.innerText.trim();
    }
    questionText = questionText
      .replace(/^Câu\s*\d+\s*/i, '')
      .replace(/(Trắc nghiệm|Điền chỗ trống|Tự luận|Đúng sai)\s*:*/i, '')
      .replace(/^\s*:\s*/, '')
      .trim();

    if (questionText) {
      questionText = `Câu hỏi ${currentQuestionIndex}: ${questionText}`;
    }

    let options = [];
    if (questionType === "Trắc nghiệm") {
      const radioInputs = document.querySelectorAll('input[type="radio"]');
      if (radioInputs.length > 0) {
        options = Array.from(radioInputs).map(radio => {
          const container = radio.closest('label, div.relative, div.flex');
          return container ? container.innerText.trim() : "";
        }).filter(text => text.length > 0);
      } else {
        const fallbackNodes = document.querySelectorAll('div.relative.flex.items-center, label');
        options = Array.from(fallbackNodes).map(node => node.innerText.trim()).filter(text => text.length > 0);
      }
      options = [...new Set(options)];
    } 
    else if (questionType === "Đúng sai") {
      const statementContainers = document.querySelectorAll('div.flex-1.overflow-y-auto div.bg-white div.flex.items-start, .flex-1.min-w-0');
      if (statementContainers.length > 0) {
        options = Array.from(statementContainers).map(div => div.innerText.trim().replace(/\n/g, ' - ')).filter(t => t.length > 0);
      }
    } 
    else if (questionType === "Điền chỗ trống" || questionType === "Tự luận") {
      const hasTextarea = document.querySelector('textarea') !== null;
      const hasInput = document.querySelector('input[type="text"]') !== null;
      if (hasTextarea) options = ["(Yêu cầu nhập đoạn văn bản dài)"];
      else if (hasInput) options = ["(Yêu cầu nhập từ/cụm từ)"];
      else options = ["(Khu vực nhập văn bản)"];
    }
    if (questionText) {
      results.push({
        id: currentQuestionIndex,
        type: questionType,
        question: questionText,
        options: options
      });
      console.log(`Đã lưu câu ${currentQuestionIndex} [Dạng: ${questionType}] - Có ${options.length} đáp án.`);
    } else {
      console.log(`Bỏ qua câu ${currentQuestionIndex} - Không xác định được text.`);
    }

    const nextBtn = [...document.querySelectorAll("button")].find(b => /Câu tiếp|Next/i.test(b.innerText));
    
    if (nextBtn && !nextBtn.disabled) {
      nextBtn.click();
      currentQuestionIndex++;
      await delay(200); 
    } else {
      console.log("Hoàn thành quá trình quét.");
      break;
    }
  }
  const blob = new Blob([JSON.stringify(results, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "full_questions.json";
  a.click();
})();