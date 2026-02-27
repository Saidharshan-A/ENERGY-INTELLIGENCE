class ActionAgent:

    def act(self, insights, risk_level):
        return {
            "risk_level": risk_level,
            "insights": insights
        }