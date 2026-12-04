using System;
using NUnit.Framework;
using OrderKit.Api;

namespace OrderKit.Tests
{
    [TestFixture]
    public class QuoteHandlersTests
    {
        [Test]
        public void NullRequestThrowsArgumentNull()
        {
            Assert.Throws<ArgumentNullException>(() => QuoteHandlers.Quote(null));
        }

        [Test]
        public void NullBatchThrowsArgumentNull()
        {
            Assert.Throws<ArgumentNullException>(() => QuoteHandlers.Batch(null));
        }
    }
}
