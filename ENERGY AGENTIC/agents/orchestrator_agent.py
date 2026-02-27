from agents.perception_agent import PerceptionAgent
from agents.reasoning_agent import ReasoningAgent
from agents.decision_agent import DecisionAgent
from agents.action_agent import ActionAgent


class OrchestratorAgent:

    def __init__(self):
        self.perception = PerceptionAgent()
        self.reasoning = ReasoningAgent()
        self.decision = DecisionAgent()
        self.action = ActionAgent()

    def run(self, input_data):
        observed = self.perception.collect(input_data)
        insights = self.reasoning.analyze(observed)
        risk = self.decision.decide(insights)
        result = self.action.act(insights, risk)

        return result