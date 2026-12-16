// Week boundaries use the device's clock: tests run in UTC, wherever they run.
module.exports = () => {
  process.env.TZ = "UTC";
};
