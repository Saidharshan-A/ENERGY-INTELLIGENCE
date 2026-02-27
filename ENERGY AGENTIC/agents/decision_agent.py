class DecisionAgent:

    def decide(self, insights):
        if len(insights) >= 2:
            return "HIGH"
        elif len(insights) == 1:
            return "MEDIUM"
        else:
            return "LOW"