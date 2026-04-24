package com.example.CanteenSystem.dto;

import java.util.List;

public class RedeemRequest {
    private String voucherCode;
    private Double totalAmount;
    private List<RedeemItemDto> items;

    public String getVoucherCode() { return voucherCode; }
    public void setVoucherCode(String voucherCode) { this.voucherCode = voucherCode; }
    public Double getTotalAmount() { return totalAmount; }
    public void setTotalAmount(Double totalAmount) { this.totalAmount = totalAmount; }
    public List<RedeemItemDto> getItems() { return items; }
    public void setItems(List<RedeemItemDto> items) { this.items = items; }
}
