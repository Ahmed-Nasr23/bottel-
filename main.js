// ... الكود الموجود مسبقًا...
const model = document.getElementById('myModel');

model.setAttribute('auto-rotate', 'true');
model.style.setProperty('--rotation-per-second', '80deg', 'important');

// احفظ النمط (style) الأصلي حتى نتمكن من العودة إليه عندما نرجع لأول الصفحة
const initialStyle = model.getAttribute('style') || '';

// ... الكود الموجود مسبقًا...

// إضافات: تحريك الموديل بناءً على التمرير ووضعه بجانب عناصر ar3 ومركز داخل ar4
// ملاحظة: لا نطبّق ستايلات الوضعية مباشرة عند التحميل حتى يبقى الموديل في مكانه الأصلي.
// ستُطبَّق عند أول تفاعل (تمرير) ليبدأ السلوك الديناميكي.
let modelActive = false;
let userScrolled = false;

function activateModel() {
  if (modelActive) return;
  modelActive = true;
  model.style.position = 'fixed';
  model.style.transition = 'top 300ms ease, left 300ms ease, transform 300ms ease';
  model.style.pointerEvents = 'none';
  model.style.zIndex = '9999';
}

function deactivateModel() {
  if (!modelActive && !userScrolled) return;
  // أوقف أي مؤقتات وحالات تثبيت مؤقتة
  clearTemporaryStuck();
  if (stuckTimeoutId) {
    clearTimeout(stuckTimeoutId);
    stuckTimeoutId = null;
  }
  modelActive = false;
  userScrolled = false;
  ticking = false;
  // استعد إلى النمط (style) الأصلي (يحافظ على أي خصائص غير مضمنة مثل auto-rotate)
  if (initialStyle) {
    model.setAttribute('style', initialStyle);
  } else {
    model.removeAttribute('style');
  }
  // أعد خاصية الدوران إن احتجت (إذا كانت مطلوبة دائمًا)
  model.setAttribute('auto-rotate', 'true');
  model.style.setProperty('--rotation-per-second', '80deg', 'important');
}

const containerAr1 = document.querySelector('#ar1, .ar1');
const containerAr3 = document.querySelector('#ar3, .ar3');
const containerAr4 = document.querySelector('#ar4, .ar4');

let ticking = false;
let isStuck = false;            // تثبيت مؤقت (ar3)
let stuckTimeoutId = null;
let currentStuckKey = null;
let stuckToAr4 = false;         // تثبيت دائم عندما تكون ar4 مرئية

function clearTemporaryStuck() {
  if (stuckTimeoutId) {
    clearTimeout(stuckTimeoutId);
    stuckTimeoutId = null;
  }
  isStuck = false;
  currentStuckKey = null;
}

function updateModelPosition() {
  ticking = false;

  // إذا لم يتم تفعيل الموديل بعد ولم يتفاعل المستخدم، أبقِ الوضعية الأصلية.
  if (!modelActive && !userScrolled) {
    return;
  }
  // تأكد من التفعيل
  if (!modelActive) activateModel();

  const vw = window.innerWidth;
  const vh = window.innerHeight;

  // إذا كانت ar1 مرئية -> اجعل الموديل يتحرك مع الصفحة (يتبع التمرير داخل ar1)
  if (containerAr1) {
    const rect1 = containerAr1.getBoundingClientRect();
    if (rect1.bottom > 0 && rect1.top < vh) {
      // ضع الموديل بوضعية مطلقة (absolute) بالنسبة للمستند بحيث "يهبط" مع التمرير.
      const docTop = rect1.top + window.scrollY;
      const centerX = rect1.left + rect1.width / 2;
      const centerY = docTop + rect1.height / 2;

      model.style.position = 'absolute';
      model.style.transition = 'left 150ms ease, top 150ms ease, transform 150ms ease';
      model.style.pointerEvents = 'none';
      model.style.zIndex = '9999';

      // ضع الموديل على يمين أو يسار الحاوية حسب المساحة المتاحة
      let leftPos;
      if (centerX < vw / 2) {
        // الحاوية في النصف الأيسر -> ضع الموديل على الحافة اليمنى للحاوية
        leftPos = Math.min(window.scrollX + rect1.left + rect1.width + 20, window.scrollX + vw - 80);
      } else {
        // الحاوية في النصف الأيمن -> ضع الموديل على يسار الحاوية (أبعد قليلاً لتجنب التداخل)
        leftPos = Math.max(window.scrollX + rect1.left - 200, window.scrollX + 20); // إزاحة إضافية
      }

      model.style.transform = 'translateY(-50%)';
      model.style.display = '';
      model.style.opacity = '1';
      model.style.left = `${Math.round(leftPos)}px`;
      model.style.top = `${Math.round(centerY)}px`;

      // مسح حالات التثبيت الأخرى
      clearTemporaryStuck();
      stuckToAr4 = false;
      return;
    }
  }

  // تأكد من وضع التثبيت (fixed) للتراكب عندما لا يكون في ar1
  if (model.style.position !== 'fixed') {
    model.style.position = 'fixed';
    model.style.transition = 'top 300ms ease, left 300ms ease, transform 300ms ease';
    model.style.pointerEvents = 'none';
    model.style.zIndex = '9999';
  }

  // إذا كان الموديل مثبتًا حاليًا على ar4، أبقه في المركز داخل ar4 إلى أن تختفي ar4
  if (containerAr4) {
    const rect4 = containerAr4.getBoundingClientRect();
    if (rect4.bottom > 0 && rect4.top < vh) {
      // مركز الحاوية ar4
      const centerX = rect4.left + rect4.width / 2;
      
      // التعديل المطلوب: نضع مركز الموديل قرب قاع الحاوية (85%) ليتماشى مع الموديلات الأخرى
      const targetTop = rect4.top + rect4.height * 0.85; // **<<-- التعديل لجعله أسفل**
      
      const targetLeft = Math.max(20, Math.min(vw - 80, centerX));
      model.style.transform = 'translate(-50%,-50%)';
      model.style.display = '';
      model.style.opacity = '1';
      model.style.left = `${Math.round(targetLeft)}px`;
      model.style.top = `${Math.round(targetTop)}px`;

      // علّم حالة التثبيت على ar4 (بدون مؤقت) وامسح أي تثبيت مؤقت لـ ar3
      stuckToAr4 = true;
      clearTemporaryStuck();
      return;
    } else {
      if (stuckToAr4) {
        // ar4 خرجت من العرض -> حرر حالة التثبيت لاستئناف السلوك الطبيعي
        stuckToAr4 = false;
      }
    }
  }

  // أثناء التثبيت المؤقت (توقف ar3 لمدة ثانية) لا تقم بتحديث الوضعية
  if (isStuck) {
    return;
  }

  // الوضعية الافتراضية الاحتياطية (أعلى-يمين)
  let targetLeft = Math.min(vw - 120, vw - 160);
  let targetTop = 120;

  // إذا كانت ar3 موجودة، افحص العناصر الفرعية وثبّت الموديل مؤقتًا عندما يكون العنصر الفرعي في المركز
  if (containerAr3) {
    const children = Array.from(containerAr3.querySelectorAll('p, *'));
    if (children.length) {
      const viewportCenterY = vh / 2;
      let best = null;
      let bestDist = Infinity;
      let bestElem = null;
      children.forEach(ch => {
        const r = ch.getBoundingClientRect();
        const centerY = r.top + r.height / 2;
        const dist = Math.abs(centerY - viewportCenterY);
        if (dist < bestDist) {
          bestDist = dist;
          best = r;
          bestElem = ch;
        }
      });

      if (best && bestElem) {
        // تحديد ما إذا كان العنصر يقع في اليسار أو اليمين بصريًا:
        const elemCenterX = best.left + best.width / 2;
        const isElemOnRight = elemCenterX > vw / 2;

        // حساب موضع اليسار للموديل: إذا كان العنصر على اليمين -> ضع الموديل على يساره، وإلا فضعه على يمينه
        const margin = 20; // زيادة الهامش على الجانب الأيمن حتى لا يغطي الموديل النص عند وضعه على اليمين
        let leftPos;
        if (isElemOnRight) {
          // إزاحة إضافية حتى لا يتداخل الموديل مع النص في الفقرات الموجودة على الجانب الأيمن
          leftPos = Math.max(20, best.left - 260); 
        } else {
          // ضع الموديل على يمين العنصر
          leftPos = Math.min(vw - 80, best.right + margin); 
        }
        const topPos = best.top + best.height / 2;

        // إذا كان مركز العنصر الفرعي قريبًا من مركز إطار العرض -> ثبّت لمدة ثانية واحدة
        const centerThreshold = 40; // مدى تحمل بالبكسل
        if (bestDist <= centerThreshold) {
          const key = bestElem.dataset.stickKey || (bestElem.dataset.stickKey = (Math.random() + '').slice(2));
          if (currentStuckKey !== key) {
            // ابدأ التثبيت المؤقت
            clearTemporaryStuck();
            currentStuckKey = key;
            isStuck = true;

            model.style.transform = 'translateY(-50%)';
            model.style.display = '';
            model.style.opacity = '1';
            model.style.left = `${Math.round(leftPos)}px`;
            model.style.top = `${Math.round(topPos)}px`;

            // أبقِ التثبيت لمدة ثانية واحدة، ثم حرره (اسمح بالتحديثات التالية)
            stuckTimeoutId = setTimeout(() => {
              clearTemporaryStuck();
              stuckTimeoutId = null;
              // بعد التحرير، قم بتحديث واحد إضافي لإعادة وضع الموديل بشكل صحيح
              requestAnimationFrame(updateModelPosition);
            }, 1000);
            return;
          } else {
            // مثبت بالفعل على هذا العنصر الفرعي، فقط تأكد من تطابق الوضعية
            model.style.transform = 'translateY(-50%)';
            model.style.display = '';
            model.style.opacity = '1';
            model.style.left = `${Math.round(leftPos)}px`;
            model.style.top = `${Math.round(topPos)}px`;
            return;
          }
        } else {
          // ليس قريبًا من المركز -> فقط اتبع (لا تثبيت)
          targetLeft = leftPos;
          targetTop = topPos;
          model.style.transform = 'translateY(-50%)';
          model.style.display = '';
          model.style.opacity = '1';
          model.style.left = `${Math.round(targetLeft)}px`;
          model.style.top = `${Math.round(targetTop)}px`;
          return;
        }
      }
    }
  }

  // وضعية احتياطية (إذا لم يتحقق أي مما سبق)
  model.style.transform = 'translate(-50%, 0)';
  model.style.left = `${Math.round(targetLeft)}px`;
  model.style.top = `${Math.round(targetTop)}px`;
  model.style.display = '';
  model.style.opacity = '1';
}

function onScrollOrResize(e) {
  // إذا مرر المستخدم للأعلى (scrollY === 0) -> ارجع الموديل لمكانه الأصلي
  if (window.scrollY === 0) {
    deactivateModel();
    return;
  }

  // فعّل وأعِد التموضع فقط عند التمرير الفعلي من قِبل المستخدم.
  if (e && e.type === 'scroll') {
    userScrolled = true;
    if (!modelActive) activateModel();
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateModelPosition);
    }
    return;
  }

  // بالنسبة لأحداث تغيير الحجم، استجب فقط إذا كان الموديل قد تم تفعيله بالفعل عن طريق التمرير.
  if (e && e.type === 'resize') {
    if (!modelActive) return;
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateModelPosition);
    }
  }
}

window.addEventListener('scroll', onScrollOrResize, { passive: true });
window.addEventListener('resize', onScrollOrResize);

// تأكيد موضعة أولية عند التحميل (لا تُفعل السلوك الديناميكي حتى التمرير)
document.addEventListener('DOMContentLoaded', () => {
  // لا نفعل activateModel هنا لكي يبقى الموديل في مكانه الأصلي عند فتح الصفحة
  // لكن نضمن وجود القيمة المحفوظة initialStyle (تمت قراءتها سابقًا)
});
// ... الكود الموجود مسبقًا...