import { StyleSheet } from "react-native";

export const ui = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#0B1832",
    padding: 16
  },
  title: {
    color: "#C4CBC3",
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 12
  },
  input: {
    borderWidth: 1,
    borderColor: "#83A0CE",
    borderRadius: 10,
    padding: 10,
    color: "#fff",
    marginBottom: 10
  },
  card: {
    backgroundColor: "#26415E",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10
  },
  text: {
    color: "#fff"
  },
  button: {
    backgroundColor: "#8CA8C3",
    borderRadius: 10,
    padding: 12,
    marginVertical: 6
  },
  buttonText: {
    color: "#0B1832",
    fontWeight: "700",
    textAlign: "center"
  },
  row: {
    flexDirection: "row",
    gap: 8,
    flexWrap: "wrap"
  },
  chip: {
    backgroundColor: "#C4CBC3",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 99
  },
  chipText: {
    color: "#0B1832",
    fontWeight: "600"
  }
});
