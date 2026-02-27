class EnergyData:
    def __init__(self, ac_on, fan_on, tv_on, laptop_on,
                 ac_hours, fan_hours, tv_hours, laptop_hours,
                 total_units):

        self.ac_on = ac_on
        self.fan_on = fan_on
        self.tv_on = tv_on
        self.laptop_on = laptop_on

        self.ac_hours = ac_hours
        self.fan_hours = fan_hours
        self.tv_hours = tv_hours
        self.laptop_hours = laptop_hours

        self.total_units = total_units
        