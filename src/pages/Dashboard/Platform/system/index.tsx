import type React from "react"

// import { FormField } from "@/components/form/form-field"
// import { FormSection } from "@/components/form/form-section"
import { Button } from "@/components/ui/button"
import { useState } from "react"

interface GeneralSettingsData {
    // Site Info
    siteTitle: string
    siteTagline: string
    logo: File | null
    favicon: File | null

    // Localization
    timezone: string
    defaultLanguage: string
    currencyFormat: string
    dateTimeFormat: string

    // Appearance
    theme: string
    brandColors: string
    typography: string

    // Site Behavior
    homepage: string
    errorPage: string
    maintenanceMode: boolean
}

function GeneralSettings() {
    const [formData, setFormData] = useState<GeneralSettingsData>({
        siteTitle: "",
        siteTagline: "",
        logo: null,
        favicon: null,
        timezone: "",
        defaultLanguage: "",
        currencyFormat: "",
        dateTimeFormat: "",
        theme: "",
        brandColors: "",
        typography: "",
        homepage: "",
        errorPage: "",
        maintenanceMode: false,
    })

    console.log(setFormData)
    // const updateField = (field: keyof GeneralSettingsData, value: string | boolean | File | null) => {
    //     setFormData((prev) => ({ ...prev, [field]: value }))
    // }
 

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        console.log("General Settings Data:", formData)
    }

    return (
        <form onSubmit={handleSubmit} className="w-full">
            <div className="grid grid-cols-2 gap-6 w-full">
                {/* <FormSection title="Site Info" description="Basic information about your site"> */}
                    {/* <FormField
                        type="text"
                        label="Site Title / Platform Name"
                        value={formData.siteTitle}
                        onChange={(value:any) => updateField("siteTitle", value)}
                        placeholder="My Awesome Site"
                        required
                    />
                    <FormField
                        type="textarea"
                        label="Site Tagline / Description"
                        value={formData.siteTagline}
                        onChange={(value:any) => updateField("siteTagline", value)}
                        placeholder="A brief description of your site"
                        rows={2}
                    />
                    <FormField
                        type="file"
                        label="Logo"
                        value={formData.logo}
                        onChange={(file) => updateField("logo", file)}
                        accept="image/*"
                        preview={true}
                        description="Upload your site logo (PNG, JPG, SVG recommended)"
                    />
                    <FormField
                        type="file"
                        label="Favicon"
                        value={formData.favicon}
                        onChange={(file) => updateField("favicon", file)}
                        accept="image/x-icon,image/png,image/svg+xml"
                        preview={true}
                        description="Upload your site favicon (.ico, .png, or .svg)"
                    /> */}

                    
                {/* </FormSection> */}

                {/* <FormSection title="Localization" description="Configure regional and language settings">
                    <FormField
                        type="select"
                        label="Timezone"
                        value={formData.timezone}
                        onChange={(value:any) => updateField("timezone", value)}
                        options={[
                            { value: "UTC", label: "UTC" },
                            { value: "America/New_York", label: "Eastern Time (US)" },
                            { value: "America/Chicago", label: "Central Time (US)" },
                            { value: "America/Denver", label: "Mountain Time (US)" },
                            { value: "America/Los_Angeles", label: "Pacific Time (US)" },
                            { value: "Europe/London", label: "London" },
                            { value: "Europe/Paris", label: "Paris" },
                            { value: "Asia/Tokyo", label: "Tokyo" },
                        ]}
                        placeholder="Select timezone"
                    />
                    <FormField
                        type="select"
                        label="Default Language"
                        value={formData.defaultLanguage}
                        onChange={(value:any) => updateField("defaultLanguage", value)}
                        options={[
                            { value: "en", label: "English" },
                            { value: "es", label: "Spanish" },
                            { value: "fr", label: "French" },
                            { value: "de", label: "German" },
                            { value: "it", label: "Italian" },
                            { value: "pt", label: "Portuguese" },
                            { value: "ja", label: "Japanese" },
                            { value: "ko", label: "Korean" },
                        ]}
                        placeholder="Select language"
                    />
                    <FormField
                        type="select"
                        label="Currency Format"
                        value={formData.currencyFormat}
                        onChange={(value:any) => updateField("currencyFormat", value)}
                        options={[
                            { value: "USD", label: "USD ($)" },
                            { value: "EUR", label: "EUR (€)" },
                            { value: "GBP", label: "GBP (£)" },
                            { value: "JPY", label: "JPY (¥)" },
                            { value: "CAD", label: "CAD (C$)" },
                            { value: "AUD", label: "AUD (A$)" },
                        ]}
                        placeholder="Select currency"
                    />
                    <FormField
                        type="select"
                        label="Date & Time Format"
                        value={formData.dateTimeFormat}
                        onChange={(value:any) => updateField("dateTimeFormat", value)}
                        options={[
                            { value: "MM/DD/YYYY", label: "MM/DD/YYYY (US)" },
                            { value: "DD/MM/YYYY", label: "DD/MM/YYYY (EU)" },
                            { value: "YYYY-MM-DD", label: "YYYY-MM-DD (ISO)" },
                            { value: "DD-MM-YYYY", label: "DD-MM-YYYY" },
                        ]}
                        placeholder="Select format"
                    />
                </FormSection>

                <FormSection title="Appearance" description="Customize the look and feel of your site">
                    <FormField
                        type="select"
                        label="Theme / Template"
                        value={formData.theme}
                        onChange={(value:any) => updateField("theme", value)}
                        options={[
                            { value: "default", label: "Default" },
                            { value: "modern", label: "Modern" },
                            { value: "classic", label: "Classic" },
                            { value: "minimal", label: "Minimal" },
                            { value: "dark", label: "Dark" },
                        ]}
                        placeholder="Select theme"
                    />
                    <FormField
                        type="text"
                        label="Brand Colors"
                        value={formData.brandColors}
                        onChange={(value:any) => updateField("brandColors", value)}
                        placeholder="#3B82F6, #10B981, #F59E0B"
                        description="Comma-separated hex color codes"
                    />
                    <FormField
                        type="select"
                        label="Typography"
                        value={formData.typography}
                        onChange={(value:any) => updateField("typography", value)}
                        options={[
                            { value: "inter", label: "Inter" },
                            { value: "roboto", label: "Roboto" },
                            { value: "open-sans", label: "Open Sans" },
                            { value: "lato", label: "Lato" },
                            { value: "montserrat", label: "Montserrat" },
                        ]}
                        placeholder="Select font family"
                    />
                </FormSection>

                <FormSection title="Site Behavior" description="Configure how your site behaves">
                    <FormField
                        type="text"
                        label="Homepage Selection"
                        value={formData.homepage}
                        onChange={(value:any) => updateField("homepage", value)}
                        placeholder="/home or page ID"
                        description="Path or page identifier for your homepage"
                    />
                    <FormField
                        type="text"
                        label="Error Page Selection"
                        value={formData.errorPage}
                        onChange={(value:any) => updateField("errorPage", value)}
                        placeholder="/404 or page ID"
                        description="Path or page identifier for your error page"
                    />
                    <FormField
                        type="switch"
                        label="Maintenance Mode"
                        checked={formData.maintenanceMode}
                        onChange={(value:any) => updateField("maintenanceMode", value)}
                        description="Enable to show maintenance page to visitors"
                    />
                </FormSection> */}
            </div>

            <div className="flex justify-end">
                <Button type="submit" size="lg">
                    Save General Settings
                </Button>
            </div>
        </form>
    )
}

export default GeneralSettings;