class ReasoningAgent:

    def analyze(self, energy_data):
        insights = []

        if energy_data.ac_hours > 6:
            insights.append("High AC usage detected.")

        if energy_data.total_units > 10:
            insights.append("High overall energy consumption.")

        if energy_data.ac_on and energy_data.fan_on:
            insights.append("Fan running with AC may increase energy waste.")

        return insights