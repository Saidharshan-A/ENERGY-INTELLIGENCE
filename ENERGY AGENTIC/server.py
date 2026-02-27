import time
from models import EnergyData
from agents.orchestrator_agent import OrchestratorAgent

def simulate_energy():
    """
    Simulated energy data.
    You can later replace this with real frontend data.
    """

    return EnergyData(
        ac_on=True,
        fan_on=True,
        tv_on=False,
        laptop_on=True,
        ac_hours=7,
        fan_hours=5,
        tv_hours=1,
        laptop_hours=3,
        total_units=12
    )


if __name__ == "__main__":

    agent = OrchestratorAgent()

    print("⚡ WattWise Agent Started...")
    print("Press CTRL + C to stop.\n")

    while True:
        energy_data = simulate_energy()

        result = agent.run(energy_data)

        print("----- Energy Report -----")
        print("AC Hours:", energy_data.ac_hours)
        print("Fan Hours:", energy_data.fan_hours)
        print("TV Hours:", energy_data.tv_hours)
        print("Laptop Hours:", energy_data.laptop_hours)
        print("Total Units:", energy_data.total_units)
        print("Risk Level:", result["risk_level"])
        print("Insights:", result["insights"])
        print("-------------------------\n")

        time.sleep(5)  # Wait 5 seconds