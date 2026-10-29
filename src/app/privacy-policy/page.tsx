export const metadata = {
  title: "Privacy Policy | VolleyLive",
  description: "VolleyLive Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-white text-gray-900">
      <div className="mx-auto max-w-4xl px-5 py-12 sm:px-8">
        <h1 className="mb-2 text-3xl font-bold">Нууцлалын бодлого</h1>
        <p className="mb-10 text-sm text-gray-500">
          Privacy Policy · Сүүлд шинэчилсэн: 2026 оны 9-р сарын 8
        </p>

        <div className="space-y-8 leading-7">
          <section>
            <h2 className="mb-3 text-xl font-semibold">1. Ерөнхий мэдээлэл</h2>
            <p>
              VolleyLive нь волейболын тоглолтын мэдээлэл, шууд дамжуулалт,
              бичлэг, статистик болон бусад холбогдох контентыг хэрэглэгчдэд
              хүргэх үйлчилгээ юм.
            </p>
            <p className="mt-3">
              Энэхүү Нууцлалын бодлого нь VolleyLive вэбсайт болон мобайл
              аппликейшнийг ашиглах үед мэдээллийг хэрхэн цуглуулах, ашиглах,
              хадгалах болон хамгаалах талаар тайлбарлана.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold">
              2. Бидний цуглуулж болох мэдээлэл
            </h2>

            <p>Үйлчилгээг ашиглах үед дараах мэдээллийг боловсруулж болно:</p>

            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>
                <strong>Бүртгэлийн мэдээлэл:</strong> хэрэглэгчийн нэр болон
                бүртгэл, нэвтрэлтийг удирдахад шаардлагатай мэдээлэл.
              </li>
              <li>
                <strong>Төхөөрөмжийн мэдээлэл:</strong> хэрэглэгчийн
                төхөөрөмжийг ялгах зорилгоор үүсгэсэн төхөөрөмжийн
                таних тэмдэг (device identifier).
              </li>
              <li>
                <strong>Захиалга болон эрхийн мэдээлэл:</strong> Pro эрхийн
                төлөв, хүчинтэй хугацаа болон захиалгатай холбоотой мэдээлэл.
              </li>
              <li>
                <strong>Төлбөрийн мэдээлэл:</strong> төлбөрийн хүсэлт,
                нэхэмжлэхийн дугаар, төлбөр амжилттай болсон эсэх зэрэг
                гүйлгээний төлөвтэй холбоотой мэдээлэл.
              </li>
              <li>
                <strong>Push notification мэдээлэл:</strong> мэдэгдэл
                хүргэхэд шаардлагатай төхөөрөмжийн push notification token.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold">
              3. Мэдээллийг хэрхэн ашигладаг вэ?
            </h2>

            <p>Цуглуулсан мэдээллийг дараах зорилгоор ашиглаж болно:</p>

            <ul className="mt-3 list-disc space-y-2 pl-6">
              <li>Хэрэглэгчийн бүртгэл болон нэвтрэлтийг ажиллуулах;</li>
              <li>Pro эрх болон үйлчилгээний хандалтыг удирдах;</li>
              <li>Төлбөрийн төлөвийг баталгаажуулах;</li>
              <li>Төхөөрөмж болон хэрэглэгчийн session-ийг удирдах;</li>
              <li>Push notification хүргэх;</li>
              <li>Үйлчилгээний найдвартай байдал, аюулгүй байдлыг хангах;</li>
              <li>Техникийн алдаа болон үйлчилгээний асуудлыг шийдвэрлэх.</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold">
              4. Төлбөрийн үйлчилгээ
            </h2>

            <p>
              VolleyLive нь зарим үйлчилгээ болон Pro эрхийг төлбөртэйгээр
              санал болгож болно. Төлбөр боловсруулах үед гуравдагч талын
              төлбөрийн үйлчилгээ ашиглагдаж болно.
            </p>

            <p className="mt-3">
              VolleyLive нь хэрэглэгчийн банкны картын бүрэн мэдээллийг өөрийн
              сервер дээр хадгалах зорилгогүй. Бид төлбөрийн үйлчилгээ үзүүлэгчээс
              төлбөрийн төлөв, нэхэмжлэх болон гүйлгээтэй холбоотой шаардлагатай
              мэдээллийг хүлээн авч боловсруулж болно.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold">
              5. Push notification
            </h2>

            <p>
              VolleyLive апп нь тоглолт эхлэх, үйлчилгээний шинэчлэлт болон
              бусад холбогдох мэдээллийг хүргэх зорилгоор push notification
              ашиглаж болно.
            </p>

            <p className="mt-3">
              Push notification хүргэхэд Firebase Cloud Messaging зэрэг
              үйлчилгээ ашиглагдаж болно. Хэрэглэгч төхөөрөмжийнхөө
              тохиргооноос notification зөвшөөрлийг хүссэн үедээ өөрчилж болно.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold">
              6. Гуравдагч талын үйлчилгээ
            </h2>

            <p>
              VolleyLive-ийн ажиллагаанд hosting, database, content delivery,
              төлбөр болон notification зэрэг техникийн үйлчилгээ үзүүлэгчид
              ашиглагдаж болно.
            </p>

            <p className="mt-3">
              Эдгээр үйлчилгээ үзүүлэгч нь өөрийн нууцлалын бодлого болон
              үйлчилгээний нөхцөлийн дагуу тодорхой мэдээлэл боловсруулж болно.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold">
              7. Мэдээллийн аюулгүй байдал
            </h2>

            <p>
              Бид хэрэглэгчийн мэдээллийг зөвшөөрөлгүй хандалт, өөрчлөлт,
              задруулалт болон устгалтаас хамгаалахын тулд боломжит техникийн
              болон зохион байгуулалтын хамгаалалтын арга хэмжээг ашиглана.
            </p>

            <p className="mt-3">
              Гэсэн хэдий ч интернетээр дамжуулж буй мэдээллийн аюулгүй
              байдлыг 100 хувь баталгаажуулах боломжгүй.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold">
              8. Мэдээлэл хадгалах хугацаа
            </h2>

            <p>
              Хэрэглэгчийн мэдээллийг үйлчилгээ үзүүлэх, хууль ёсны шаардлага
              биелүүлэх, маргаан шийдвэрлэх болон системийн аюулгүй байдлыг
              хангахад шаардлагатай хугацаанд хадгалж болно.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold">
              9. Хэрэглэгчийн эрх
            </h2>

            <p>
              Хэрэглэгч өөрийн бүртгэл болон хувийн мэдээлэлтэй холбоотой
              хүсэлт гаргах, мэдээллээ засуулах эсвэл боломжтой тохиолдолд
              устгуулах хүсэлт гаргах эрхтэй.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold">
              10. Бүртгэл болон мэдээлэл устгах
            </h2>

            <p>
              Хэрэглэгч өөрийн VolleyLive бүртгэл болон түүнтэй холбоотой
              мэдээллийг устгуулах хүсэлт гаргаж болно.
            </p>

            <p className="mt-3">
              Устгах хүсэлт гаргахын тулд доорх холбоо барих хаягаар бидэнтэй
              холбогдоно уу. Хүсэлтийг баталгаажуулсны дараа хууль болон
              аюулгүй байдлын шаардлагаар хадгалах шаардлагатай мэдээллээс
              бусад холбогдох мэдээллийг устгах арга хэмжээ авна.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold">11. Хүүхдийн нууцлал</h2>

            <p>
              VolleyLive нь хүүхдээс хувийн мэдээлэл зориудаар цуглуулах
              зорилготой үйлчилгээ биш. Хэрэв хүүхдийн мэдээлэл зохисгүйгээр
              цугларсан гэж үзвэл бидэнтэй холбоо барина уу.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold">
              12. Нууцлалын бодлогын өөрчлөлт
            </h2>

            <p>
              Энэхүү Нууцлалын бодлогыг үйлчилгээ, хууль эрх зүй болон
              техникийн шаардлагын өөрчлөлттэй холбоотойгоор шинэчилж болно.
              Шинэчилсэн хувилбарыг энэ хуудсанд нийтэлнэ.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold">13. Холбоо барих</h2>

            <p>
              Нууцлал, хувийн мэдээлэл болон бүртгэл устгахтай холбоотой
              хүсэлт байвал VolleyLive-тэй холбоо барина уу.
            </p>

            <div className="mt-4 rounded-xl bg-gray-100 p-5">
              <p>
                <strong>Үйлчилгээ:</strong> VolleyLive
              </p>
              <p>
                <strong>Вэбсайт:</strong> www.volleylive.mn
              </p>
              <p>
                <strong>И-мэйл:</strong> flyingshoyo10@gmail.com
              </p>
            </div>
          </section>

          <hr className="my-10" />

          <section>
            <h2 className="mb-3 text-2xl font-bold">Privacy Policy — English</h2>

            <p>
              VolleyLive provides volleyball-related content including match
              information, live streams, replays, statistics and related
              services.
            </p>

            <p className="mt-3">
              When you use VolleyLive, we may process account information,
              device identifiers, subscription and entitlement information,
              transaction status information, and push notification tokens
              necessary to provide and secure the service.
            </p>

            <p className="mt-3">
              This information may be used to authenticate users, manage Pro
              access, verify payment status, manage devices and sessions,
              deliver notifications, maintain service security and resolve
              technical issues.
            </p>

            <p className="mt-3">
              VolleyLive may use third-party service providers for payment
              processing, hosting, databases, content delivery and push
              notifications. Push notifications may be delivered using
              Firebase Cloud Messaging.
            </p>

            <p className="mt-3">
              We retain information only for as long as reasonably necessary
              to provide the service, comply with applicable obligations,
              resolve disputes and maintain security.
            </p>

            <p className="mt-3">
              Users may contact VolleyLive to request access to, correction
              of, or deletion of their account and associated personal
              information, subject to applicable legal and security
              requirements.
            </p>

            <p className="mt-3">
              This Privacy Policy may be updated when our services, technical
              systems or legal requirements change. The latest version will
              be published on this page.
            </p>

            <p className="mt-5">
              <strong>Contact:</strong> flyingshoyo10@gmail.com
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}