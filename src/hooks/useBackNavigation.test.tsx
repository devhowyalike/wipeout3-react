import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation, useNavigate } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import { getParentPath, useBackNavigation } from "./useBackNavigation";

afterEach(cleanup);

describe("getParentPath", () => {
  it.each([
    ["/teams/feisar", "/teams"],
    ["/teams/feisar/screensaver", "/teams/feisar"],
    ["/game/previews/movies", "/game/previews"],
    ["/teams/", "/"],
    ["/news", "/"],
    ["/", "/"],
    ["/teams/unknown/deeper", "/teams"],
    ["/nope/deeper", "/"],
    ["/Teams/Feisar", "/teams"],
    ["/GAME/Previews/Movies", "/game/previews"],
    ["/%74eams/feisar", "/teams"],
    ["/teams/%E0%A4%A", "/teams"],
    ["/teams%2Ffeisar/missing", "/"],
    ["/game%2Fpreviews/movies", "/"],
  ])("%s -> %s", (input, expected) => {
    expect(getParentPath(input)).toBe(expected);
  });
});

function Harness() {
  const goBack = useBackNavigation();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (
    <>
      <output>{pathname}</output>
      <button onClick={goBack}>back</button>
      <button onClick={() => navigate("/teams/feisar")}>feisar</button>
    </>
  );
}

const pathname = () => screen.getByRole("status").textContent;
const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));

describe("useBackNavigation", () => {
  it("climbs the menu hierarchy on direct entry", () => {
    render(
      <MemoryRouter initialEntries={["/teams/feisar/screensaver"]}>
        <Harness />
      </MemoryRouter>,
    );

    click("back");
    expect(pathname()).toBe("/teams/feisar");
    click("back");
    expect(pathname()).toBe("/teams");
    click("back");
    expect(pathname()).toBe("/");
  });

  it("goes back through history after in-app navigation", () => {
    render(
      <MemoryRouter initialEntries={["/news"]}>
        <Harness />
      </MemoryRouter>,
    );

    click("feisar");
    click("back");
    expect(pathname()).toBe("/news");
  });

  it("returns to the entry page, then climbs, after navigating from a fallback", () => {
    render(
      <MemoryRouter initialEntries={["/game/previews/movies"]}>
        <Harness />
      </MemoryRouter>,
    );

    click("back");
    expect(pathname()).toBe("/game/previews");
    click("feisar");
    click("back");
    expect(pathname()).toBe("/game/previews");
    click("back");
    expect(pathname()).toBe("/game");
  });
});
