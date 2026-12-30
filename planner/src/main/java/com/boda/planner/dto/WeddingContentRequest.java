package com.boda.planner.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public class WeddingContentRequest {
    @Size(max = 160, message = "El título admite máximo 160 caracteres") @NotBlank private String title;
    @Size(max = 100, message = "El nombre 1 admite máximo 100 caracteres") @NotBlank private String partnerOneName;
    @Size(max = 100, message = "El nombre 2 admite máximo 100 caracteres") @NotBlank private String partnerTwoName;
    @NotNull private LocalDate weddingDate;
    @Size(max = 160, message = "El nombre del lugar admite máximo 160 caracteres") private String venueName;
    @Size(max = 255, message = "La dirección admite máximo 255 caracteres") private String venueAddress;
    private String locationsJson = "[]";
    private Integer maxRegisteredGuests;
    private String welcomeMessage;
    private String storyText;
    @Size(max = 255, message = "El código de vestimenta admite máximo 255 caracteres") private String dressCode;
    @Size(max = 80, message = "El estilo de vestimenta admite máximo 80 caracteres") private String dressCodePreset;
    @Size(max = 500, message = "La imagen de vestimenta tiene una dirección demasiado larga") private String dressCodeImageUrl;
    private Boolean showDressCodePalette = false;
    private String dressCodeColorsJson = "[]";
    @Size(max = 500, message = "El enlace del mapa admite máximo 500 caracteres") private String mapUrl;
    @Size(max = 500, message = "El enlace de la mesa de regalos admite máximo 500 caracteres") private String giftRegistryUrl;
    private String giftOptionsJson = "[]";
    private String scheduleJson = "[]";
    private String faqJson = "[]";
    private String tablesJson = "[]";
    private Boolean showWelcome = true;
    private Boolean showStory = true;
    private Boolean showSchedule = true;
    private Boolean showDressCode = true;
    private Boolean showLocation = true;
    private Boolean showGiftRegistry = true;
    private Boolean showFaq = true;
    private Boolean showTables = true;
    @Pattern(regexp = "^$|^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$", message = "El color principal debe tener formato #RRGGBB") private String primaryColor = "#7fb3a8";
    @Pattern(regexp = "^$|^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$", message = "El color de acento debe tener formato #RRGGBB") private String accentColor = "#b79a62";
    @Pattern(regexp = "^$|^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$", message = "El color de fondo debe tener formato #RRGGBB") private String backgroundColor = "#f4f1ea";
    @Pattern(regexp = "^$|^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$", message = "El color de los laterales debe tener formato #RRGGBB") private String lateralColor = "#e8efe9";
    @Pattern(regexp = "^$|^(BOHEME_FLORAL|ALEX_BRUSH|GREAT_VIBES|PARISIENNE|PINYON_SCRIPT|ALLURA|DANCING_SCRIPT|CORMORANT_GARAMOND|PLAYFAIR_DISPLAY|EB_GARAMOND|LORA|GEORGIA|MONTSERRAT|RALEWAY|JOSEFIN_SANS|LATO)$", message = "La fuente de letra seleccionada no existe") private String fontNames;
    @Pattern(regexp = "^$|^(BOHEME_FLORAL|ALEX_BRUSH|GREAT_VIBES|PARISIENNE|PINYON_SCRIPT|ALLURA|DANCING_SCRIPT|CORMORANT_GARAMOND|PLAYFAIR_DISPLAY|EB_GARAMOND|LORA|GEORGIA|MONTSERRAT|RALEWAY|JOSEFIN_SANS|LATO)$", message = "La fuente de letra seleccionada no existe") private String fontGuest;
    @Pattern(regexp = "^$|^(BOHEME_FLORAL|ALEX_BRUSH|GREAT_VIBES|PARISIENNE|PINYON_SCRIPT|ALLURA|DANCING_SCRIPT|CORMORANT_GARAMOND|PLAYFAIR_DISPLAY|EB_GARAMOND|LORA|GEORGIA|MONTSERRAT|RALEWAY|JOSEFIN_SANS|LATO)$", message = "La fuente de letra seleccionada no existe") private String fontTitles;
    @Pattern(regexp = "^$|^(BOHEME_FLORAL|ALEX_BRUSH|GREAT_VIBES|PARISIENNE|PINYON_SCRIPT|ALLURA|DANCING_SCRIPT|CORMORANT_GARAMOND|PLAYFAIR_DISPLAY|EB_GARAMOND|LORA|GEORGIA|MONTSERRAT|RALEWAY|JOSEFIN_SANS|LATO)$", message = "La fuente de letra seleccionada no existe") private String fontText;
    @Pattern(regexp = "^$|^(FLORAL_ROMANCE|EDITORIAL_CARDS|EDITORIAL_FLORAL_COMBO|BOHO_CHIC_MINIMAL|GARDEN_ENVELOPE)$", message = "La plantilla seleccionada no existe") private String templateId = "FLORAL_ROMANCE";
    @Size(max = 120, message = "El nombre del papá de la novia admite máximo 120 caracteres") private String brideFatherName;
    @Size(max = 120, message = "El nombre de la mamá de la novia admite máximo 120 caracteres") private String brideMotherName;
    @Size(max = 120, message = "El nombre del papá del novio admite máximo 120 caracteres") private String groomFatherName;
    @Size(max = 120, message = "El nombre de la mamá del novio admite máximo 120 caracteres") private String groomMotherName;
    @Size(max = 120, message = "El nombre del padrino admite máximo 120 caracteres") private String godfatherName;
    @Size(max = 120, message = "El nombre de la madrina admite máximo 120 caracteres") private String godmotherName;
    @Size(max = 255, message = "La cita bíblica o referencia admite máximo 255 caracteres") private String welcomeCitation;
    @Size(max = 500, message = "El logo tiene una dirección demasiado larga") private String customLogoUrl;
    @Size(max = 255, message = "Los correos de notificación admiten máximo 255 caracteres en total") private String notificationEmail;
    private LocalDate rsvpDeadline;
    @Pattern(regexp = "^$|^\\+?[0-9][0-9 ()-]{6,18}$", message = "El WhatsApp de la primera persona debe tener solo números, con código de país (ej. +51 987 654 321)") private String contactOnePhone;
    @Pattern(regexp = "^$|^\\+?[0-9][0-9 ()-]{6,18}$", message = "El WhatsApp de la segunda persona debe tener solo números, con código de país (ej. +51 987 654 321)") private String contactTwoPhone;

    public String getNotificationEmail() { return notificationEmail; }
    public void setNotificationEmail(String notificationEmail) { this.notificationEmail = notificationEmail; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getPartnerOneName() { return partnerOneName; }
    public void setPartnerOneName(String value) { this.partnerOneName = value; }
    public String getPartnerTwoName() { return partnerTwoName; }
    public void setPartnerTwoName(String value) { this.partnerTwoName = value; }
    public LocalDate getWeddingDate() { return weddingDate; }
    public void setWeddingDate(LocalDate value) { this.weddingDate = value; }
    public String getVenueName() { return venueName; }
    public void setVenueName(String value) { this.venueName = value; }
    public String getVenueAddress() { return venueAddress; }
    public void setVenueAddress(String value) { this.venueAddress = value; }
    public String getLocationsJson() { return locationsJson; }
    public void setLocationsJson(String value) { this.locationsJson = value; }
    public Integer getMaxRegisteredGuests() { return maxRegisteredGuests; }
    public void setMaxRegisteredGuests(Integer value) { this.maxRegisteredGuests = value; }
    public String getWelcomeMessage() { return welcomeMessage; }
    public void setWelcomeMessage(String value) { this.welcomeMessage = value; }
    public String getStoryText() { return storyText; }
    public void setStoryText(String value) { this.storyText = value; }
    public String getDressCode() { return dressCode; }
    public void setDressCode(String value) { this.dressCode = value; }
    public String getDressCodePreset() { return dressCodePreset; }
    public void setDressCodePreset(String value) { this.dressCodePreset = value; }
    public String getDressCodeImageUrl() { return dressCodeImageUrl; }
    public void setDressCodeImageUrl(String value) { this.dressCodeImageUrl = value; }
    public Boolean getShowDressCodePalette() { return showDressCodePalette; }
    public void setShowDressCodePalette(Boolean value) { this.showDressCodePalette = value; }
    public String getDressCodeColorsJson() { return dressCodeColorsJson; }
    public void setDressCodeColorsJson(String value) { this.dressCodeColorsJson = value; }
    public String getMapUrl() { return mapUrl; }
    public void setMapUrl(String value) { this.mapUrl = value; }
    public String getGiftRegistryUrl() { return giftRegistryUrl; }
    public void setGiftRegistryUrl(String value) { this.giftRegistryUrl = value; }
    public String getGiftOptionsJson() { return giftOptionsJson; }
    public void setGiftOptionsJson(String value) { this.giftOptionsJson = value; }
    public String getScheduleJson() { return scheduleJson; }
    public void setScheduleJson(String value) { this.scheduleJson = value; }
    public String getFaqJson() { return faqJson; }
    public void setFaqJson(String value) { this.faqJson = value; }
    public String getTablesJson() { return tablesJson; }
    public void setTablesJson(String value) { this.tablesJson = value; }
    public Boolean getShowWelcome() { return showWelcome; }
    public void setShowWelcome(Boolean value) { this.showWelcome = value; }
    public Boolean getShowStory() { return showStory; }
    public void setShowStory(Boolean value) { this.showStory = value; }
    public Boolean getShowSchedule() { return showSchedule; }
    public void setShowSchedule(Boolean value) { this.showSchedule = value; }
    public Boolean getShowDressCode() { return showDressCode; }
    public void setShowDressCode(Boolean value) { this.showDressCode = value; }
    public Boolean getShowLocation() { return showLocation; }
    public void setShowLocation(Boolean value) { this.showLocation = value; }
    public Boolean getShowGiftRegistry() { return showGiftRegistry; }
    public void setShowGiftRegistry(Boolean value) { this.showGiftRegistry = value; }
    public Boolean getShowFaq() { return showFaq; }
    public void setShowFaq(Boolean value) { this.showFaq = value; }
    public Boolean getShowTables() { return showTables; }
    public void setShowTables(Boolean value) { this.showTables = value; }
    public String getPrimaryColor() { return primaryColor; }
    public void setPrimaryColor(String value) { this.primaryColor = value; }
    public String getAccentColor() { return accentColor; }
    public void setAccentColor(String value) { this.accentColor = value; }
    public String getBackgroundColor() { return backgroundColor; }
    public void setBackgroundColor(String value) { this.backgroundColor = value; }
    public String getLateralColor() { return lateralColor; }
    public void setLateralColor(String value) { this.lateralColor = value; }
    public String getFontNames() { return fontNames; }
    public void setFontNames(String value) { this.fontNames = value; }
    public String getFontGuest() { return fontGuest; }
    public void setFontGuest(String value) { this.fontGuest = value; }
    public String getFontTitles() { return fontTitles; }
    public void setFontTitles(String value) { this.fontTitles = value; }
    public String getFontText() { return fontText; }
    public void setFontText(String value) { this.fontText = value; }
    public String getTemplateId() { return templateId; }
    public void setTemplateId(String value) { this.templateId = value; }

    public String getBrideFatherName() { return brideFatherName; }
    public void setBrideFatherName(String value) { this.brideFatherName = value; }
    public String getBrideMotherName() { return brideMotherName; }
    public void setBrideMotherName(String value) { this.brideMotherName = value; }
    public String getGroomFatherName() { return groomFatherName; }
    public void setGroomFatherName(String value) { this.groomFatherName = value; }
    public String getGroomMotherName() { return groomMotherName; }
    public void setGroomMotherName(String value) { this.groomMotherName = value; }
    public String getGodfatherName() { return godfatherName; }
    public void setGodfatherName(String value) { this.godfatherName = value; }
    public String getGodmotherName() { return godmotherName; }
    public void setGodmotherName(String value) { this.godmotherName = value; }
    public String getWelcomeCitation() { return welcomeCitation; }
    public void setWelcomeCitation(String value) { this.welcomeCitation = value; }
    public String getCustomLogoUrl() { return customLogoUrl; }
    public void setCustomLogoUrl(String value) { this.customLogoUrl = value; }

    public LocalDate getRsvpDeadline() { return rsvpDeadline; }
    public void setRsvpDeadline(LocalDate value) { this.rsvpDeadline = value; }
    public String getContactOnePhone() { return contactOnePhone; }
    public void setContactOnePhone(String value) { this.contactOnePhone = value; }
    public String getContactTwoPhone() { return contactTwoPhone; }
    public void setContactTwoPhone(String value) { this.contactTwoPhone = value; }
}
