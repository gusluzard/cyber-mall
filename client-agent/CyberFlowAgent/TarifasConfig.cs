namespace CyberFlowAgent
{
    public class TarifasConfig
    {
        public double CostoPorMinuto { get; set; } = 0.02;
        public double CostoMenos15Min { get; set; } = 0.35;
        public double Costo30Min { get; set; } = 0.60;
        public double Costo60Min { get; set; } = 1.00;
    }
}