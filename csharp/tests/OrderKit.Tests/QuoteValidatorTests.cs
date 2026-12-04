using System.Collections.Generic;
using NUnit.Framework;
using OrderKit.Api;

namespace OrderKit.Tests
{
    [TestFixture]
    public class QuoteValidatorTests
    {
        private static QuoteRequestDto Request(int quantity, long unitCents) => new QuoteRequestDto
        {
            OrderId = "Q-1",
            Lines = new List<QuoteLineDto>
            {
                new QuoteLineDto { Sku = "S-1", Quantity = quantity, UnitCents = unitCents, Category = "general" }
            }
        };

        [Test]
        public void ZeroQuantityIsRejectedLikeTheOtherServices()
        {
            List<string> problems = QuoteValidator.Validate(Request(0, 100L));
            Assert.That(problems, Does.Contain("lines[0].quantity must be > 0"));
        }

        [Test]
        public void LineTotalThatOverflowsIsRejected()
        {
            List<string> problems = QuoteValidator.Validate(Request(2, long.MaxValue));
            Assert.That(problems, Does.Contain("lines[0] total overflows"));
        }

        [Test]
        public void PositiveQuantityIsAccepted()
        {
            Assert.That(QuoteValidator.Validate(Request(2, 100L)), Is.Empty);
        }
    }
}
