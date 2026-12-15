package com.boda.planner.dto;

import java.time.LocalDate;

public class WeddingResponse {
    private Long id;
    private String title;
    private String partnerOneName;
    private String partnerTwoName;
    private LocalDate weddingDate;
    private String invitationSlug;
    private Integer maxRegisteredGuests;
    private String ownerFullName;
    private Long ownerUserId;
    private String ownerEmail;
    private boolean ownerActive = true;
    private boolean invitationPublic;

    public WeddingResponse(
            Long id,
            String title,
            String partnerOneName,
            String partnerTwoName,
            LocalDate weddingDate,
            String invitationSlug,
            Integer maxRegisteredGuests,
            String ownerFullName
    ) {
        this.id = id;
        this.title = title;
        this.partnerOneName = partnerOneName;
        this.partnerTwoName = partnerTwoName;
        this.weddingDate = weddingDate;
        this.invitationSlug = invitationSlug;
        this.maxRegisteredGuests = maxRegisteredGuests;
        this.ownerFullName = ownerFullName;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getPartnerOneName() {
        return partnerOneName;
    }

    public String getPartnerTwoName() {
        return partnerTwoName;
    }

    public LocalDate getWeddingDate() {
        return weddingDate;
    }

    public String getInvitationSlug() {
        return invitationSlug;
    }

    public Integer getMaxRegisteredGuests() {
        return maxRegisteredGuests;
    }

    public String getOwnerFullName() {
        return ownerFullName;
    }

    public Long getOwnerUserId() { return ownerUserId; }
    public void setOwnerUserId(Long ownerUserId) { this.ownerUserId = ownerUserId; }
    public String getOwnerEmail() { return ownerEmail; }
    public void setOwnerEmail(String ownerEmail) { this.ownerEmail = ownerEmail; }
    public boolean isOwnerActive() { return ownerActive; }
    public void setOwnerActive(boolean ownerActive) { this.ownerActive = ownerActive; }
    public boolean isInvitationPublic() { return invitationPublic; }
    public void setInvitationPublic(boolean invitationPublic) { this.invitationPublic = invitationPublic; }
}
