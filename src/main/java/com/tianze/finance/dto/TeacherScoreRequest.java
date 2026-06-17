package com.tianze.finance.dto;

import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public class TeacherScoreRequest {

    @NotNull(message = "评定得分不能为空")
    private BigDecimal score;

    private String feedbackNote;

    public TeacherScoreRequest() {
    }

    public BigDecimal getScore() {
        return score;
    }

    public void setScore(BigDecimal score) {
        this.score = score;
    }

    public String getFeedbackNote() {
        return feedbackNote;
    }

    public void setFeedbackNote(String feedbackNote) {
        this.feedbackNote = feedbackNote;
    }
}
