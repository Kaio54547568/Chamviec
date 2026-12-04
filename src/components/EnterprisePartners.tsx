import { useState } from "react";
import { Briefcase, MapPin, Search, ShieldCheck } from "lucide-react";
import { ENTERPRISE_PARTNERS } from "../data/enterprisePartners";
import { useLanguage } from "../i18n/LanguageContext";

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();

const sectorLabels: Record<string, string> = {
  "Năng lượng & công nghệ xanh": "Energy & green technology",
  "Giáo dục": "Education",
  "Công nghệ thông tin": "Information technology",
  "Dịch vụ & phát triển nhân lực": "Services & workforce development",
  "Phát triển phần mềm": "Software development",
  "Chế biến thực phẩm": "Food processing",
  "Nông nghiệp": "Agriculture",
  "Công nghệ & kinh doanh": "Technology & business",
  "Công nghệ & thương mại": "Technology & commerce",
  "Thực phẩm & đồ uống": "Food & beverages",
  "Thương mại & dịch vụ": "Commerce & services",
  "Công nghiệp & cơ khí": "Industry & mechanical engineering",
  "Xây dựng": "Construction",
};

const CONTROL_CLASS =
  "min-h-[48px] w-full rounded-2xl border border-[var(--md-sys-color-outline)] bg-[var(--md-sys-color-surface-container-lowest)] px-4 text-sm text-[var(--md-sys-color-on-surface)]";

export function EnterprisePartners() {
  const { language } = useLanguage();
  const vi = language === "vi";
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("all");
  const [limit, setLimit] = useState(6);
  const locations = [
    ...new Set(ENTERPRISE_PARTNERS.map((partner) => partner.location)),
  ].sort();
  const matches = ENTERPRISE_PARTNERS.filter(
    (partner) =>
      (location === "all" || partner.location === location) &&
      normalize(
        `${partner.name} ${partner.displayName} ${partner.sector} ${sectorLabels[partner.sector] || ""} ${partner.location}`,
      ).includes(normalize(query.trim())),
  );
  return (
    <section
      className="min-w-0 space-y-4"
      aria-label={
        vi ? "Đơn vị đã đồng ý hỗ trợ" : "Participating organizations"
      }
    >
      <div className="space-y-2">
        <span className="cv-eyebrow">
          {vi
            ? "KẾT NỐI VỚI MÔI TRƯỜNG LÀM VIỆC"
            : "CONNECT WITH REAL WORKPLACES"}
        </span>
        <h2 className="cv-heading text-xl sm:text-2xl">
          {vi
            ? `${ENTERPRISE_PARTNERS.length} đơn vị đã đồng ý hỗ trợ`
            : `${ENTERPRISE_PARTNERS.length} organizations have agreed to support the project`}
        </h2>
        <p className="text-sm leading-relaxed text-[var(--md-sys-color-on-surface-variant)]">
          {vi
            ? "Các đơn vị đã có giấy xác nhận đồng ý phối hợp về mặt chủ trương. Thời gian, số lượng học sinh, hình thức trải nghiệm và yêu cầu an toàn sẽ được thống nhất trước khi tổ chức."
            : "These organizations have confirmed their agreement in principle. Visit dates, group sizes, formats and safety requirements will be agreed before each activity."}
        </p>
      </div>
      <div className="cv-tonal-card grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">
            {vi ? "Tìm đơn vị hoặc lĩnh vực" : "Find an organization or field"}
          </span>
          <div className="relative">
            <Search
              size={17}
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--md-sys-color-on-surface-variant)]"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setLimit(6);
              }}
              placeholder={
                vi ? "Tên doanh nghiệp, lĩnh vực…" : "Organization, field…"
              }
              className={`${CONTROL_CLASS} pl-11`}
            />
          </div>
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">
            {vi ? "Địa phương" : "Location"}
          </span>
          <select
            value={location}
            onChange={(event) => {
              setLocation(event.target.value);
              setLimit(6);
            }}
            className={CONTROL_CLASS}
          >
            <option value="all">
              {vi ? "Tất cả địa phương" : "All locations"}
            </option>
            {locations.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p
        className="text-xs text-[var(--md-sys-color-on-surface-variant)]"
        role="status"
      >
        {vi
          ? `Hiển thị ${Math.min(limit, matches.length)} / ${matches.length} đơn vị`
          : `Showing ${Math.min(limit, matches.length)} of ${matches.length} organizations`}
      </p>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {matches.slice(0, limit).map((partner) => (
          <article
            key={partner.id}
            className="cv-surface-card min-w-0 space-y-2 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)]">
                <Briefcase size={22} />
              </span>
              <span className="cv-eyebrow !text-[11px]">
                <ShieldCheck size={14} className="shrink-0" />
                {vi ? "Đã có giấy xác nhận" : "Confirmation received"}
              </span>
            </div>
            <h3 className="cv-heading text-base break-words">
              {partner.displayName}
            </h3>
            <p className="text-xs leading-relaxed text-[var(--md-sys-color-on-surface-variant)] break-words">
              {partner.name}
            </p>
            <p className="flex items-start gap-1.5 text-sm text-[var(--md-sys-color-on-surface)]">
              <MapPin size={14} className="mt-1 shrink-0" />
              <span className="min-w-0 break-words">{partner.location}</span>
            </p>
            <span className="cv-eyebrow cv-eyebrow--amber">
              {vi
                ? partner.sector
                : sectorLabels[partner.sector] || partner.sector}
            </span>
            <details className="border-t border-[var(--md-sys-color-outline-variant)] pt-1">
              <summary className="flex min-h-[44px] cursor-pointer items-center text-sm font-semibold text-[var(--md-sys-color-primary)]">
                {vi
                  ? "Thông tin & phạm vi hỗ trợ"
                  : "Details & scope of support"}
              </summary>
              <dl className="space-y-1 text-sm">
                <dt className="text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">
                  {vi
                    ? "Địa chỉ theo giấy xác nhận"
                    : "Address on confirmation"}
                </dt>
                <dd className="break-words">{partner.address}</dd>
                <dt className="pt-1 text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">
                  {vi ? "Ngày xác nhận" : "Confirmation date"}
                </dt>
                <dd>
                  {new Intl.DateTimeFormat(vi ? "vi-VN" : "en-GB", {
                    dateStyle: "long",
                    timeZone: "UTC",
                  }).format(new Date(`${partner.confirmationDate}T00:00:00Z`))}
                </dd>
                <dt className="pt-1 text-xs font-semibold text-[var(--md-sys-color-on-surface-variant)]">
                  {vi ? "Phạm vi đồng ý" : "Scope of agreement"}
                </dt>
                <dd>
                  {vi
                    ? "Tạo điều kiện tham quan, tìm hiểu môi trường làm việc, lắng nghe chia sẻ nghề nghiệp và trải nghiệm phù hợp với điều kiện của đơn vị."
                    : "Facilitating workplace visits, career conversations and practical experiences appropriate to the organization’s conditions."}
                </dd>
              </dl>
              <p className="mt-2 rounded-xl bg-[var(--cv-amber-container)] p-3 text-xs text-[var(--cv-on-amber-container)]">
                {vi
                  ? "Lịch, số chỗ và chi phí trải nghiệm chưa công bố."
                  : "Visit dates, places and costs have not been announced."}
              </p>
            </details>
          </article>
        ))}
      </div>
      {!matches.length && (
        <p className="cv-tonal-card p-4 text-sm text-[var(--md-sys-color-on-surface-variant)]">
          {vi
            ? "Chưa tìm thấy đơn vị phù hợp. Thử tên hoặc địa phương khác."
            : "No matching organizations. Try a different name or location."}
        </p>
      )}
      {limit < matches.length && (
        <button
          className="cv-btn cv-btn--tonal w-full sm:w-auto"
          onClick={() => setLimit((value) => value + 6)}
        >
          {vi ? "Xem thêm đơn vị" : "Show more organizations"}
        </button>
      )}
    </section>
  );
}
