// ترتيب الخيارات ثابت، والإجابة الأولى تحمل الفهرس صفر.
const questions = [
  {
    text: 'أي كوكب هو الأقرب إلى الشمس؟',
    options: ['الزهرة', 'عطارد', 'الأرض', 'المريخ'],
    correct: 1,
    why: 'عطارد هو الأقرب، ويبعد نحو 57.9 مليون كم عن الشمس.',
  },
  {
    text: 'ما أكبر كوكب في المجموعة الشمسية؟',
    options: ['المشتري', 'زحل', 'نبتون', 'أورانوس'],
    correct: 0,
    why: 'يبلغ قطر المشتري الاستوائي نحو 143 ألف كم.',
  },
  {
    text: 'أي كوكب يُعرف بالكوكب الأحمر؟',
    options: ['الأرض', 'الزهرة', 'زحل', 'المريخ'],
    correct: 3,
    why: 'تمنح أكاسيد الحديد تربة المريخ لونها الأحمر.',
  },
  {
    text: 'أيّ هذه الكواكب عملاق جليدي؟',
    options: ['عطارد', 'المريخ', 'أورانوس', 'المشتري'],
    correct: 2,
    why: 'أورانوس ونبتون هما العملاقان الجليديان في المجموعة الشمسية.',
  },
  {
    text: 'أي كوكب يستغرق أطول وقت ليدور حول الشمس؟',
    options: ['نبتون', 'الأرض', 'زحل', 'الزهرة'],
    correct: 0,
    why: 'نبتون هو الأبعد، وتستغرق دورته نحو 165 سنة أرضية.',
  },
];
let index = 0,
  score = 0;
function showQuestion() {
  const q = questions[index];
  $('#counter').text('السؤال ' + (index + 1) + ' من ' + questions.length);
  $('progress').val(index + 1);
  $('#question').text(q.text);
  $('#explain').text('اختر إجابة لتعرف السبب.');
  $('#step').prop('hidden', true);
  $('#answers').empty();
  q.options.forEach((label, i) => {
    const button = $('<button>').text(label);
    button.on('click', function () {
      const right = i === q.correct;
      if (right) score++;
      else button.addClass('wrong').append(' ×');
      $('#answers button').prop('disabled', true).eq(q.correct).addClass('correct').append(' ✓');
      $('#explain').text(
        (right ? 'إجابة صحيحة. ' : 'الإجابة الصحيحة هي ' + q.options[q.correct] + '. ') + q.why,
      );
      $('#step')
        .text(index === questions.length - 1 ? 'عرض النتيجة' : 'السؤال التالي')
        .prop('hidden', false)
        .trigger('focus');
    });
    $('#answers').append(button);
  });
}
$('#step').on('click', function () {
  index++;
  if (index < questions.length) {
    showQuestion();
    $('#question').trigger('focus');
    return;
  }
  $('#questionBox').prop('hidden', true);
  $('#score').text(score + ' / ' + questions.length);
  $('#result').prop('hidden', false).find('h2').trigger('focus');
});
$('#again').on('click', function () {
  index = 0;
  score = 0;
  $('#result').prop('hidden', true);
  $('#questionBox').prop('hidden', false);
  showQuestion();
  $('#question').trigger('focus');
});
showQuestion();
