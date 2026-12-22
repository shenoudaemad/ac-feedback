# ac-feedback · الشارع اللي بيسخّن نفسه

**كل مكيف بيرمي حرارته في الشارع، والشارع السخن بيخلّي كل المكيفات تشتغل أكتر وترمي حرارة أكتر. الأداة بتحسب الحلقة دي لحد ما تستقر، وبتقولك الشارع بيسخن قد إيه وكام من فاتورة الكهرباء دي معمولة عشان تغلب نفسها.**

**Every air conditioner dumps its heat into the street, and the hotter street makes every unit work harder and dump more heat. This solves that loop and says how hot the street gets and how much of the bill exists only to beat itself.**

جرّبها في ٣٠ ثانية: <https://shenoudaemad.github.io/ac-feedback/>

Try it in 30 seconds: <https://shenoudaemad.github.io/ac-feedback/?lang=en>

---

## الصور · Screenshots

صور من تشغيل الصفحة نفسها، والرسم البياني محسوب بـ`solve()` من أرقام المشروع.

**١. الصفحة (عربي)، شارع ساكن: الشارع أسخن من الهوا بـ٤٫١°، والمكيفات بتدفع ٢٩٪ زيادة من فاتورة الشارع.**

![ac-feedback running, calm street, Arabic UI](assets/ac-feedback-live-ar.png)

**٢. نفس الصفحة لتحت: جدول الأرقام (حرارة الشارع، الزيادة، الكهرباء لكل متر) وأزرار حالات الشارع.**

![ac-feedback numbers table and street presets, Arabic UI](assets/ac-feedback-results-ar.png)

**٣. الرسم البياني: الزيادة في حرارة الشارع ونسبة الزيادة في الكهرباء مقابل سرعة الهوا.**

![ac-feedback chart: street temperature rise and extra cooling power against wind speed](assets/ac-feedback-chart.png)

## المشكلة · The problem

المكيف مش بيبخّر الحرارة، هو بينقلها: بيسحبها من الشقة ويرميها في الهوا اللي قصاد الشباك. في شارع ضيق بهوا ساكن، الحرارة دي بتتكدّس في الشارع، والشارع الأسخن بيرفع الحمل على كل مكيف فيه، فكل مكيف بيرمي حرارة أكتر. ده مش تفسير نظري: في يوم ٣٨ درجة ورياح ٠٫٥ م/ث، الحلقة دي لوحدها بترفع حرارة الشارع ٤ درجات، وتخلّي ٢٩٪ من كهرباء المكيفات في الشارع ده مخصصة لمقاومة الحلقة نفسها.

An air conditioner does not destroy heat, it moves it: out of the flat, into the air outside the window. In a narrow street with little wind that heat piles up, the hotter street raises the load on every unit, and every unit dumps more heat. On a 38 °C day with 0.5 m/s of wind, the loop alone lifts the street by four degrees and makes 29% of the street's air-conditioning power exist to fight the loop itself.

## الموديل · The model

- كل شقة: حمل تبريد = UA × (حرارة الشارع − ٢٥) + حمل داخلي، وده اللي المكيف بيشيله.
- المكيف بيستهلك الحمل ده ÷ الكفاءة، والكفاءة بتقل ٢٫٥٪ لكل درجة فوق ٣٥ (بحد أدنى ١٫٤).
- اللي بيتشال في الشارع = التبريد + شغل الكمبريسور (الحرارة + الكهرباء).
- الشارع بيتحسب صندوق: الهوا بيتغيّر بمعدل ١٠٪ من سرعة الرياح اللي فوق السطوح، فالحرارة الزيادة = الحرارة المرمية ÷ (كثافة × حرارة نوعية × سرعة الهوا × ارتفاع العمار).
- الحل: بنلاقي الحرارة اللي عندها اللي بيترمي = اللي الهوا بيشيله. المعادلة رتيبة، فالحل بالتنصيف ومضمون.

- Per flat: cooling load = UA × (street temperature − 25) + internal gains.
- The unit draws that load divided by its efficiency, and efficiency falls 2.5% per degree above 35 °C (never below 1.4).
- What lands in the street is the cooling plus the compressor work.
- The street is a box: its air turns over at 10% of the wind above the roofs, so the extra temperature = dumped heat ÷ (density × heat capacity × wind × building height).
- The answer is the temperature where what the units dump equals what the air carries away. The equation is monotone, so a bisection always finds it.

## أرقام محسوبة · Computed numbers

٣٨ درجة برة، عمار ١٨ متر، ٦٠٪ من الشقق مكيفة، لكل متر طول من الشارع.

38 °C outside, 18 m buildings, 60% of flats cooled, per metre of street.

| الحالة · Case | الهوا · Wind | حرارة الشارع · Street | الزيادة · Rise | كهرباء زيادة · Extra power | من الفاتورة · Of the bill |
| --- | --- | --- | --- | --- | --- |
| شارع ساكن · calm street | ٠٫٥ م/ث | ٤٢٫١° | +٤٫١° | ٣٥٩ وات/م | ٢٩٪ |
| شارع متوسط · average | ١٫٥ | ٣٩٫١° | +١٫١° | ٩١ وات/م | ١٠٪ |
| شارع مفتوح · open street | ٤٫٠ | ٣٨٫٤° | +٠٫٤° | ٣٢ وات/م | ٤٪ |
| موجة حر · heatwave (٤٤°) | ١٫٠ | ٤٦٫٦° | +٢٫٦° | ٣١٩ وات/م | ١٨٪ |
| كل الشقق مكيفة · every flat | ١٫٠ | ٤١٫٢° | +٣٫٢° | ٤٦٢ وات/م | ٢٤٪ |

الفارق بين أول صف وآخر صف مش في عدد المكيفات ولا في نوعها، هو في الهوا بس. الشارع الساكن بيدفع أكتر من ضعف اللي بيدفعه الشارع المفتوح، عشان الحلقة اللي هو نفسه عاملها.

The difference between the first row and the third is not the units, it is the wind. The calm street pays more than twice what the open one pays, because of a loop it makes itself.

## جرّبها · Run it

افتح اللينك فوق، أو نزّل الريبو وافتح `index.html` — مفيش مكتبات ولا مفاتيح.

```bash
git clone https://github.com/shenoudaemad/ac-feedback
cd ac-feedback
python3 model.py      # الحلقة عند سرعات هوا مختلفة
python3 verify.py     # فحوصات الموديل
```

## الفحوصات · What is verified

`verify.py` بيعدّي ١٧ فحص: منحنى الكفاءة وحدّه الأدنى، عدد الشقق لكل متر، إن الحرارة المرمية = اللي الهوا بيشيله بالظبط، إن الحل نقطة ثابتة حقيقية، إن مفيش مكيفات = مفيش تسخين، الرتابة في الهوا وعدد المكيفات وحرارة اليوم، إن كل تركيبة بتستقر، إن الكهرباء = التبريد ÷ الكفاءة، إن الحلقة بتكلّف كهرباء فعلًا، والثبات.

`verify.py` runs 17 checks: the efficiency curve and its floor, flats per metre, that the dumped heat equals what the air carries away, that the solution is a true fixed point, that no units means no heating, monotonicity in wind, in unit count and in outdoor temperature, that every combination settles, that electricity equals cooling over efficiency, that the loop really costs power, and determinism.

## الحدود الصادقة · Honest limits

- مكيف واحد في كل شقة بنفس الكفاءة، ومفيش مراوح ولا تبريد مركزي ولا نوافذ مفتوحة.
- الشارع بيتحسب صندوق واحد بمعامل احتواء ١٠٪ من سرعة الرياح — تقريب شائع، مش محاكاة CFD.
- الحمل الحراري بسيط: UA ثابت + حمل داخلي ثابت. مفيش شمس على الحوائط ولا رطوبة ولا تبخير.
- منحنى الكفاءة تقريب خطي، مش منحنى شركة معيّنة.
- مفيش أثر على الشبكة ولا على الأحياء المجاورة، ولا عربيات ولا مصانع.
- الهدف حجم الحلقة وتأثيرها، مش تنبؤ بحرارة شارع معيّن في يوم معيّن.

- One unit per flat, all the same, with no fans, no central cooling and no open windows.
- The street is one box with a 10% sheltering factor, a common approximation, not a CFD simulation.
- A simple cooling load: fixed UA plus fixed internal gains. No sun on the walls, no humidity, no evaporation.
- The efficiency curve is a straight-line approximation, not a manufacturer's curve.
- No effect on the grid or neighbouring blocks, no traffic and no industry.
- The point is the size of the loop, not a forecast for one street on one day.

## الرخصة · Licence

MIT.
