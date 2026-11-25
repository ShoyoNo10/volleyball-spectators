"use client";
import { useState } from "react";

// Аймаг, сумын жагсаалтыг шаардлагатай үед шинэчилнэ.
const sums: Record<string, string> = {
  Архангай:
    "Батцэнгэл Булган Жаргалант Ихтамир Өгийнуур Өлзийт Өндөр-Улаан Тариат Төвшрүүлэх Хайрхан Хангай Хашаат Хотонт Цахир Цэнхэр Цэцэрлэг Чулуут Эрдэнэбулган Эрдэнэмандал",
  "Баян-Өлгий":
    "Алтай Алтанцөгц Баяннуур Бугат Булган Буянт Дэлүүн Ногооннуур Өлгий Сагсай Толбо Улаанхус Цэнгэл",
  Баянхонгор:
    "Баацагаан Баянбулаг Баянговь Баянлиг Баян-Овоо Баян-Өндөр Баянхонгор Баянцагаан Богд Бөмбөгөр Бууцагаан Галуут Гурванбулаг Жаргалант Жинст Заг Өлзийт Хүрээмарал Шинэжинст Эрдэнэцогт",
  Булган:
    "Баян-Агт Баяннуур Бугат Булган Бүрэгхангай Гурванбулаг Дашинчилэн Могод Орхон Рашаант Сайхан Сэлэнгэ Тэшиг Хангал Хишиг-Өндөр Хутаг-Өндөр",
  "Говь-Алтай":
    "Алтай Баян-Уул Бигэр Бугат Дарви Дэлгэр Есөнбулаг Жаргалан Тайшир Тонхил Төгрөг Халиун Хөхморьт Цогт Цээл Чандмань Шарга Эрдэнэ",
  Говьсүмбэр: "Баянтал Сүмбэр Шивээговь",
  "Дархан-Уул": "Дархан Орхон Хонгор Шарынгол",
  Дорноговь:
    "Айраг Алтанширээ Даланжаргалан Дэлгэрэх Замын-Үүд Иххэт Мандах Өргөн Сайншанд Сайхандулаан Улаанбадрах Хатанбулаг Хөвсгөл Эрдэнэ",
  Дорнод:
    "Баяндун Баянтүмэн Баян-Уул Булган Гурванзагал Дашбалбар Матад Сэргэлэн Халхгол Хөлөнбуйр Хэрлэн Цагаан-Овоо Чойбалсан Чулуунхороот",
  Дундговь:
    "Адаацаг Баянжаргалан Говь-Угтаал Гурвансайхан Дэлгэрхангай Дэлгэрцогт Дэрэн Луус Өлзийт Өндөршил Сайнцагаан Сайхан-Овоо Хулд Цагаандэлгэр Эрдэнэдалай",
  Завхан:
    "Алдархаан Асгат Баянтэс Баянхайрхан Дөрвөлжин Завханмандал Идэр Их-Уул Нөмрөг Отгон Сантмаргаз Сонгино Тосонцэнгэл Түдэвтэй Тэлмэн Тэс Ургамал Улиастай Цагаанхайрхан Цагаанчулуут Цэцэн-Уул Шилүүстэй Эрдэнэхайрхан Яруу",
  Орхон: "Баян-Өндөр Жаргалант",
  Өвөрхангай:
    "Арвайхээр Баруунбаян-Улаан Бат-Өлзий Баянгол Баян-Өндөр Богд Бүрд Гучин-Ус Есөнзүйл Зүүнбаян-Улаан Нарийнтээл Өлзийт Сант Тарагт Төгрөг Уянга Хайрхандулаан Хархорин Хужирт",
  Өмнөговь:
    "Баяндалай Баян-Овоо Булган Гурвантэс Даланзадгад Мандал-Овоо Манлай Ноён Номгон Сэврэй Ханбогд Ханхонгор Хүрмэн Цогт-Овоо Цогтцэций",
  Сүхбаатар:
    "Асгат Баруун-Урт Баяндэлгэр Дарьганга Мөнххаан Наран Онгон Сүхбаатар Түвшинширээ Түмэнцогт Уулбаян Халзан Эрдэнэцагаан",
  Сэлэнгэ:
    "Алтанбулаг Баруунбүрэн Баянгол Ерөө Жавхлант Зүүнбүрэн Мандал Орхон Орхонтуул Сайхан Сант Сүхбаатар Түшиг Хүдэр Хушаат Цагааннуур Шаамар",
  Төв: "Алтанбулаг Аргалант Архуст Баян Баяндэлгэр Баянжаргалан Баян-Өнжүүл Баянхангай Баянцагаан Баянцогт Баянчандмань Борнуур Бүрэн Дэлгэрхаан Жаргалант Заамар Зуунмод Лүн Мөнгөнморьт Өндөрширээт Сүмбэр Сэргэлэн Угтаалцайдам Цээл Эрдэнэ Эрдэнэсант Батсүмбэр",
  Увс: "Баруунтуруун Бөхмөрөн Давст Завхан Зүүнговь Зүүнхангай Малчин Наранбулаг Өлгий Өмнөговь Өндөрхангай Сагил Тариалан Түргэн Тэс Улаангом Ховд Хяргас Цагаанхайрхан",
  Ховд: "Алтай Булган Буянт Дарви Дөргөн Дуут Жаргалант Зэрэг Манхан Мөнххайрхан Мөст Мянгад Үенч Ховд Цэцэг Чандмань Эрдэнэбүрэн",
  Хөвсгөл:
    "Алаг-Эрдэнэ Арбулаг Баянзүрх Бүрэнтогтох Галт Жаргалант Их-Уул Мөрөн Рашаант Рэнчинлхүмбэ Тариалан Тосонцэнгэл Төмөрбулаг Түнэл Улаан-Уул Ханх Цагаан-Уул Цагаан-Үүр Цагааннуур Цэцэрлэг Чандмань-Өндөр Шинэ-Идэр Эрдэнэбулган",
  Хэнтий:
    "Батноров Батширээт Баян-Адарга Баянмөнх Баян-Овоо Баянхутаг Биндэр Бор-Өндөр Галшар Дадал Дархан Дэлгэрхаан Жаргалтхаан Мөрөн Норовлин Өмнөдэлгэр Хэрлэн Цэнхэрмандал",
};
const districts = [
  "Баянгол",
  "Баянзүрх",
  "Сүхбаатар",
  "Чингэлтэй",
  "Хан-Уул",
  "Сонгинохайрхан",
  "Налайх",
  "Багануур",
  "Багахангай",
];
const cls =
  "w-full min-w-0 rounded-xl border border-white/10 bg-[#252433] px-4 py-3 text-sm text-white outline-none focus:border-violet-400";
type Fields = {
  province: string;
  district: string;
  khoroo: string;
  kind: string;
  building: string;
  entrance: string;
  floor: string;
  unit: string;
  street: string;
  fence: string;
  sum: string;
  detail: string;
};
const initial: Fields = {
  province: "",
  district: "",
  khoroo: "",
  kind: "",
  building: "",
  entrance: "",
  floor: "",
  unit: "",
  street: "",
  fence: "",
  sum: "",
  detail: "",
};
export default function AddressForm({
  onChange,
}: {
  onChange: (address: string) => void;
}) {
  const [f, setF] = useState(initial);
  function update(patch: Partial<Fields>) {
    const n = { ...f, ...patch };
    setF(n);
    const ub = n.province === "Улаанбаатар";
    const parts = ub
      ? [
          n.province,
          n.district && `${n.district} дүүрэг`,
          n.khoroo && `${n.khoroo}-р хороо`,
          ...(n.kind === "apartment"
            ? [
                n.building && `Байр: ${n.building}`,
                n.entrance && `Орц: ${n.entrance}`,
                n.floor && `Давхар: ${n.floor}`,
                n.unit && `Тоот: ${n.unit}`,
              ]
            : [
                n.street && `Гудамж: ${n.street}`,
                n.fence && `Хашаа: ${n.fence}`,
              ]),
          n.detail,
        ]
      : [
          n.province && `${n.province} аймаг`,
          n.sum && `${n.sum} сум`,
          n.detail,
        ];
    const valid =
      n.province &&
      (ub
        ? n.district &&
          n.khoroo &&
          (n.kind === "apartment"
            ? n.building.trim() && n.floor.trim() && n.unit.trim()
            : n.kind === "house" && n.street.trim() && n.fence.trim())
        : n.sum);
    const address = parts.filter(Boolean).join(", ");
    onChange(valid && address.length <= 500 ? address : "");
  }
  function select(
    key: keyof Fields,
    label: string,
    options: string[],
    patch?: (v: string) => Partial<Fields>,
  ) {
    return (
      <label className="block space-y-2 text-xs text-white/60">
        <span>{label}</span>
        <select
          required
          className={cls}
          value={f[key]}
          onChange={(e) =>
            update(patch ? patch(e.target.value) : { [key]: e.target.value })
          }
        >
          <option value="">Сонгох</option>
          {options.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
      </label>
    );
  }
  function input(
    key: keyof Fields,
    label: string,
    required = true,
    maxLength = 60,
  ) {
    return (
      <label className="block min-w-0 space-y-2 text-xs text-white/60">
        <span>{label}</span>
        <input
          required={required}
          maxLength={maxLength}
          className={cls}
          value={f[key]}
          onChange={(e) => update({ [key]: e.target.value })}
          placeholder={label}
        />
      </label>
    );
  }
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-bold">Хүргэлтийн хаяг</h3>
      {select(
        "province",
        "Хот / Аймаг",
        ["Улаанбаатар", ...Object.keys(sums)],
        (v) => ({ ...initial, province: v }),
      )}
      {f.province === "Улаанбаатар" ? (
        <>
          {select("district", "Дүүрэг", districts, (v) => ({
            district: v,
            khoroo: "",
          }))}
          {input("khoroo", "Хорооны дугаар", true, 3)}
          <label className="block space-y-2 text-xs text-white/60">
            <span>Хаягийн төрөл</span>
            <select
              required
              className={cls}
              value={f.kind}
              onChange={(e) =>
                update({
                  kind: e.target.value,
                  building: "",
                  entrance: "",
                  floor: "",
                  unit: "",
                  street: "",
                  fence: "",
                })
              }
            >
              <option value="">Сонгох</option>
              <option value="apartment">Орон сууц</option>
              <option value="house">Гэр хороолол / Хашаа</option>
            </select>
          </label>
          {f.kind === "apartment" ? (
            <>
              {input("building", "Хотхон / Байрны дугаар")}
              <div className="grid grid-cols-3 gap-2">
                {input("entrance", "Орц", false, 15)}
                {input("floor", "Давхар", true, 15)}
                {input("unit", "Тоот", true, 20)}
              </div>
            </>
          ) : f.kind === "house" ? (
            <>
              {input("street", "Гудамж")}
              {input("fence", "Хашааны дугаар")}
            </>
          ) : null}
        </>
      ) : f.province ? (
        select("sum", "Сум", sums[f.province].split(" "))
      ) : null}
      {f.province &&
        input(
          "detail",
          f.province === "Улаанбаатар"
            ? "Таних тэмдэг (заавал биш)"
            : "Баг / Хүлээн авах газар (заавал биш)",
          false,
          150,
        )}
    </div>
  );
}
