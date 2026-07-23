import type { ListingItem } from "@/common/listing.interface";
import BusinessPhotos from "@/components/business-photo";
import { MiniNotePreview } from "@/components/mini-note-preview";
import {
  formatDateTime,
  formatMoney,
  formatNumber,
  formatText,
} from "./listing-format";
import { Rows, Section, Stat } from "./listing-view-ui";
import { UserProfileSection } from "./user-profile";
import { PendingChangesToggleCompare } from "./pending-changes";

const withPeriod = (value: string, period?: string | null): string =>
  value && value !== "-" && period ? `${value} / ${period}` : value;

export function LeftRail({
  listing,
  industriesLabel,
  subIndustriesLabel,
}: {
  listing: ListingItem;
  industriesLabel: string;
  subIndustriesLabel: string;
}) {
  return (
    <div className="space-y-4 lg:sticky lg:top-0 lg:self-start max-h-[70vh] overflow-auto pr-0 sm:pr-4 scrollbar-thin">
      <BusinessPhotos
        business={{
          business_title: listing.business_title,
          photo_url: listing.photo_url ?? null,
        }}
      />

      <Section title="Performance" description="Engagement snapshot">
        <div className="grid grid-cols-2 gap-3">
          <Stat label="Views" value={formatNumber(listing.views)} />
          <Stat label="Clicks" value={formatNumber(listing.clicks)} />
          <Stat label="Enquiries" value={formatNumber(listing.enquiries)} />
          <Stat label="Total Search" value={formatNumber(listing.total_search)} />
        </div>

        {typeof listing.inquiries_count === "number" ? (
          <p className="mt-3 text-xs text-muted-foreground">
            Inquiries count: {listing.inquiries_count.toLocaleString()}
          </p>
        ) : null}
      </Section>

      <Section title="Quick Facts" description="At-a-glance">
        <Rows
          rows={[
            { label: "Business Type", value: formatText(listing.business_type) },
            { label: "Management Type", value: formatText(listing.management_type) },
            { label: "Listing Price", value: formatMoney(listing.listing_price) },
            {
              label: "Revenue",
              value: withPeriod(formatText(listing.revenue), listing.revenuePeriod),
            },
            {
              label: "EBITDA",
              value: withPeriod(formatMoney(listing.ebitda), listing.ebitdaPeriod),
            },
            { label: "Location", value: formatText(listing.location) },
            { label: "Industries", value: industriesLabel },
            { label: "Sub-Industries", value: subIndustriesLabel },
          ]}
        />
      </Section>

      <Section title="System" description="Metadata">
        <Rows
          rows={[
            { label: "User Type", value: formatText(listing.user_type) },
            { label: "Created At", value: formatDateTime(listing.created_at) },
            { label: "Updated At", value: formatDateTime(listing.updated_at) },
          ]}
        />
      </Section>
    </div>
  );
}

export function RightContent({
  listing,
  industriesLabel,
  subIndustriesLabel,
}: {
  listing: ListingItem;
  industriesLabel: string;
  subIndustriesLabel: string;
}) {
  return (
    <div className="space-y-4 lg:sticky lg:top-0 lg:self-start max-h-[70vh] overflow-auto pr-0 sm:pr-4 scrollbar-thin">
      <PendingChangesToggleCompare listing={listing} defaultOpen={false} />

      <Section title="Overview" description="Core business information">
        <Rows
          rows={[
            { label: "Business Title", value: formatText(listing.business_title) },
            { label: "Business Name", value: formatText(listing.business_name) },
            { label: "Internal Reference", value: formatText(listing.internal_reference) },
            { label: "Owner Email", value: formatText(listing.user_email) },
            { label: "Contact Name", value: formatText(listing.contact_name) },
            { label: "Contact Email", value: formatText(listing.contact_email) },
            { label: "Contact Phone", value: formatText(listing.contact_phone) },
            {
              label: "Display Contact Info",
              value:
                typeof listing.is_display_contact_info === "boolean"
                  ? listing.is_display_contact_info
                    ? "Yes"
                    : "No"
                  : "-",
            },
            { label: "Staff", value: listing.staff ?? "-" },
            { label: "Est. Year", value: listing.est_year ?? "-" },
          ]}
        />

        <div className="mt-4 space-y-2">
          <div className="text-xs text-muted-foreground">Business Description</div>
          <div className="rounded-xl bg-background/70 p-3 text-sm leading-relaxed whitespace-pre-wrap">
            <MiniNotePreview
              html={listing.business_description}
              className="w-full max-w-md"
            />
          </div>
        </div>

        {listing.key_highlights ? (
          <div className="mt-4 space-y-2">
            <div className="text-xs text-muted-foreground">Key Highlights</div>
            <div className="rounded-xl bg-background/70 p-3 text-sm leading-relaxed whitespace-pre-wrap">
              {listing.key_highlights}
            </div>
          </div>
        ) : null}

        {listing.notice ? (
          <div className="mt-4 space-y-2">
            <div className="text-xs text-muted-foreground">Notice</div>
            <div className="rounded-xl bg-background/70 p-3 text-sm whitespace-pre-wrap">
              {listing.notice}
            </div>
          </div>
        ) : null}

        {listing.dlt_reason ? (
          <div className="mt-4 space-y-2">
            <div className="text-xs text-muted-foreground">Delete Reason</div>
            <div className="rounded-xl bg-background/70 p-3 text-sm whitespace-pre-wrap">
              {listing.dlt_reason}
            </div>
          </div>
        ) : null}
      </Section>

      <Section title="Financials" description="Pricing and profitability">
        <Rows
          rows={[
            { label: "Listing Price", value: formatMoney(listing.listing_price) },
            { label: "Sale Amount", value: formatMoney(listing.sale_amount) },
            { label: "Rent", value: formatMoney(listing.rent) },
            {
              label: "Revenue",
              value: withPeriod(formatText(listing.revenue), listing.revenuePeriod),
            },
            { label: "Profit", value: formatMoney(listing.profit) },
            {
              label: "EBITDA",
              value: withPeriod(formatMoney(listing.ebitda), listing.ebitdaPeriod),
            },
            { label: "Stock Value", value: listing.stock_value ?? "-" },
          ]}
        />
      </Section>

      <Section title="Industries" description="Classification and tags">
        <Rows
          rows={[
            { label: "First Industry", value: formatText(listing.first_industry) },
            { label: "First Sub-Industry", value: formatText(listing.first_sub_industry) },
            { label: "Industries", value: industriesLabel },
            { label: "Sub-Industries", value: subIndustriesLabel },
          ]}
        />
      </Section>

      <UserProfileSection listing={listing} />
    </div>
  );
}